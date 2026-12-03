import { randomUUID } from 'node:crypto'
import type { WebSocket } from 'ws'
import {
  CHAT_COOLDOWN_S, MAX_ACTION_BURST, MAX_CLIENT_MSG_BYTES,
  MAX_CMDS_PER_SEC, MAX_INPUTS_PER_SEC, PICKUP_RANGE, TICK_RATE,
} from '../shared/constants'
import { CLASSES, maxHpFor } from '../shared/classes'
import { ITEMS, itemName } from '../shared/items'
import { BOARD, BUYBACK, MERCHANT, SMITH, STOCK, nearNpc } from '../shared/npc'
import { craftMissingText, recipeOf } from '../shared/craft'
import {
  bountyCountsItem, bountyDone, bountyOf, bountyTargetName, bountyUnit, type BountyId,
} from '../shared/bounty'
import { DUEL_MAX_S, DUEL_RANGE, duelTeleportNotice } from '../shared/duel'
import { nearWaystation, waystationOf } from '../shared/waystation'
import {
  GATHER_MAX, GATHER_MIN, GATHER_RANGE, GATHER_RESPAWN_S, gatherNodeOf,
} from '../shared/gather'
import { MOBS } from '../shared/mobs'
import { healTakenMulOf } from '../shared/status'
import { bumpBounty, grantExp } from './combatResolve'
import { restoreProfile } from '../shared/domain/player/profile'
import { PART_NAME, equipBonus, equipOf, type EquipPart } from '../shared/equip'
import { MIN_CLIENT_VERSION, PROTOCOL_VERSION, isEmptyChatFrame, parseClientMsg } from '../shared/protocol'
import type { ErrorCode, ServerMsg } from '../shared/protocol'
import type { DropState, PlayerState } from '../shared/types'
import { addItem, consumeItem, consumeSlot, countOf, wuzhuAddSafe } from './inventory'
import { bumpStat } from '../shared/stats'
import { planExpand, planPlace, planRemove, planUpgrade } from '../shared/homestead/action'
import { buildingDef } from '../shared/homestead/catalog'
import type { HomesteadBuildingId } from '../shared/homestead/types'
import { newPlayer, type Room } from './room'
import type { ConnectionLimits } from './infrastructure/attemptLimiter'
import type { ConnectionWatch } from './infrastructure/connectionWatch'

const INPUT_QUEUE_MAX = 180

/**
 * 家园四件事：摆 / 升 / 拆 / 扩建。
 *
 * 规则与计费全在 `shared/homestead/action.ts`（两端同值的纯函数），这里只做
 * 三件服务端才做的事：读角色、按结果扣五铢、写回并 markDirty（要落库）。
 * 失败一律只发 notice，状态一个字节都不动。
 */
export function handleHomesteadPlace(
  room: Room, playerId: string, id: HomesteadBuildingId, gx: number, gy: number,
): void {
  const p = room.players.get(playerId)
  if (!p || p.dead) return
  const r = planPlace(p.homestead, p.wuzhu, id, gx, gy)
  if (!r.ok) {
    room.events.push({ type: 'notice', playerId: p.id, text: `摆不了：${r.reason}` })
    return
  }
  if (!wuzhuAddSafe(p.wuzhu, -r.cost)) {
    room.events.push({ type: 'notice', playerId: p.id, text: '五铢账目异常，这次操作取消' })
    return
  }
  p.homestead = r.layout
  p.wuzhu -= r.cost
  room.markDirty(p.id)
  room.events.push({
    type: 'notice', playerId: p.id,
    text: `${buildingDef(id)?.name ?? '建筑'}已放下（-${r.cost} 五铢）`,
  })
}

export function handleHomesteadUpgrade(
  room: Room, playerId: string, gx: number, gy: number,
): void {
  const p = room.players.get(playerId)
  if (!p || p.dead) return
  const r = planUpgrade(p.homestead, p.wuzhu, gx, gy)
  if (!r.ok) {
    room.events.push({ type: 'notice', playerId: p.id, text: `升不了：${r.reason}` })
    return
  }
  if (!wuzhuAddSafe(p.wuzhu, -r.cost)) {
    room.events.push({ type: 'notice', playerId: p.id, text: '五铢账目异常，这次操作取消' })
    return
  }
  p.homestead = r.layout
  p.wuzhu -= r.cost
  room.markDirty(p.id)
  const built = r.layout.buildings.find((b) => b.gx === gx && b.gy === gy)
  room.events.push({
    type: 'notice', playerId: p.id,
    text: `${buildingDef(built?.id)?.name ?? '建筑'}升到 ${built?.level ?? '?'} 级（-${r.cost} 五铢）`,
  })
}

export function handleHomesteadRemove(
  room: Room, playerId: string, gx: number, gy: number,
): void {
  const p = room.players.get(playerId)
  if (!p || p.dead) return
  const r = planRemove(p.homestead, gx, gy)
  if (!r.ok) {
    room.events.push({ type: 'notice', playerId: p.id, text: `拆不了：${r.reason}` })
    return
  }
  p.homestead = r.layout
  room.markDirty(p.id)
  room.events.push({ type: 'notice', playerId: p.id, text: '已拆掉一栋' })
}

export function handleHomesteadExpand(room: Room, playerId: string): void {
  const p = room.players.get(playerId)
  if (!p || p.dead) return
  const r = planExpand(p.homestead, p.wuzhu)
  if (!r.ok) {
    room.events.push({ type: 'notice', playerId: p.id, text: `扩不了：${r.reason}` })
    return
  }
  if (!wuzhuAddSafe(p.wuzhu, -r.cost)) {
    room.events.push({ type: 'notice', playerId: p.id, text: '五铢账目异常，这次操作取消' })
    return
  }
  p.homestead = r.layout
  p.wuzhu -= r.cost
  room.markDirty(p.id)
  room.events.push({
    type: 'notice', playerId: p.id, text: `地块已扩建（-${r.cost} 五铢）`,
  })
}

/**
 * 把地上那件东西塞进这个人的包里。**捡取规则只有这一处出处** ——
 * 手动按 C 与服务端的自动拾取（server/loop.ts）共用它。
 *
 * 返回值区分三种结果而不是一个布尔，是因为两个入口对「背包满」的反应不同：
 * 手动那次要提示，自动那次必须闭嘴（它每 tick 都会重试，提示就是每秒 10 条）。
 */
export function grabDrop(
  room: Room, p: PlayerState, d: DropState,
): 'ok' | 'full' | 'far' {
  // NaN 坐标的 hypot 是 NaN，NaN > 半径是 false 会放行；改成 !(/<=) 让非有限判远。
  const dx = d.x - p.x
  const dy = d.y - p.y
  // 欧氏距离不小于任一轴绝对差：一轴已经超出拾取半径就必然判远，省下开方。
  // NaN 轴上 abs>NaN 为 false，会落到原来的 hypot 守门，行为不变。
  if (Math.abs(dx) > PICKUP_RANGE || Math.abs(dy) > PICKUP_RANGE
    || !(Math.hypot(dx, dy) <= PICKUP_RANGE)) return 'far'
  // 「本职业秘籍直接习得」这条路第 2 轮删掉了：招式改成按等级解锁，
  // 秘籍不再解锁任何东西，降级成普通材料照常进背包（第 4 轮的商店会收它们）。
  // learn 事件也随之删除 —— 学到新招现在由客户端从 levelup 事件自己算出来
  // （skillsOf(cls, level) 与 skillsOf(cls, level - 1) 的差集），不用新协议字段。
  if (!addItem(p, d.itemId, d.count)) return 'full'
  room.drops.delete(d.id)
  room.markDirty(p.id)
  return 'ok'
}

export function handlePickup(room: Room, playerId: string, dropId: string): void {
  const p = room.players.get(playerId)
  const d = room.drops.get(dropId)
  if (!p || !d || p.dead) return

  // 手动拾取**不看归属**：谁都能捡别人的东西，这条规则没变。
  // ownerId 只决定「替谁自动捡」，见 DropState.ownerId
  if (grabDrop(room, p, d) === 'full') {
    room.events.push({ type: 'notice', playerId: p.id, text: '背包已满' })
  }
  // 成功时不推 pickup 事件：客户端在按下 C 的那一刻就本地播过音效了
  // （见 GameScene.tryPickup），两边都推会双响
}

/**
 * 传送离场等同退出切磋：人已经不在原地，不该继续和那边的对手切磋。
 * 必须在坐标改写之前收场 —— endDuel 要按 playerId 找双方、按开打时的血量还原。
 * 没有切磋时是纯空操作，不在切磋中的行为逐位不变。
 */
function interruptDuelOnTeleport(room: Room, p: PlayerState): void {
  // 邀战是按「站在对方面前」发起的，人一走就不作数了。收到与发出的都撤，
  // 否则在新地点点接受，会带着旧的那场邀战去匹配一个早不在身边的人。
  // 与 endDuel 分开：没在切磋时也要清，in-flight 的邀请同样会过期。
  room.clearDuelInvites(p.id)
  if (room.duelOf(p.id)) {
    const ids = room.endDuel(p.id)
    for (const id of ids) {
      room.events.push({
        type: 'notice',
        playerId: id,
        text: id === p.id ? duelTeleportNotice('', true)
          : duelTeleportNotice(room.players.get(p.id)?.nickname ?? '有人'),
      })
    }
    // 收场后扫一遍残留：若有条目仍指向已结束的一方（坏状态或早先漏收场），
    // 走同一个 endDuel 收口把血与异常还原，别把孤立条目带到新地点。
    let swept = true
    while (swept) {
      swept = false
      for (const [id, d] of [...room.duels]) {
        // 坏条目（值为空 / foeId 不是字符串）没有可还原的状态，直接摘掉；
        // 交给 endDuel 会因为它读不到 d 而空转，while 循环就出不来了。
        if (!d || typeof d.foeId !== 'string') {
          room.duels.delete(id)
          swept = true
          continue
        }
        if (!room.duels.has(d.foeId) || d.foeId === id) {
          room.endDuel(id)
          swept = true
        }
      }
    }
  }
}

/**
 * 回城：传送回中心村。
 *
 * **在途的状态必须一起清掉。** 只改 x/y 的话，下一子步 `advance` 照着旧
 * path 继续往原地走，人回了城又自己走回去；蓄气不清的话读条走完会在中心村
 * 放出一个朝着几百像素外旧落点的技能。
 */
function recall(room: Room, p: PlayerState): void {
  interruptDuelOnTeleport(room, p)
  teleport(p, room.map.spawnX, room.map.spawnY)
  room.events.push({
    type: 'notice', playerId: p.id, text: '回城符生效 —— 已回到中心村',
  })
}

/**
 * 把人挪到 (x, y)，**连同在途的一切一起清掉**。
 *
 * 只改 x/y 的话，下一子步 `advance` 照着旧 path 继续往原地走，人到了那边
 * 又自己走回来；蓄气不清的话读条走完会在新地方放出一个朝着几百像素外
 * 旧落点的技能。回城符踩过这个坑，驿站走的是同一条路，所以提成一个函数
 * ——两处各写一遍迟早会漏掉其中一个字段。
 */
function teleport(p: PlayerState, x: number, y: number): void {
  p.x = x
  p.y = y
  p.vx = 0
  p.vy = 0
  p.path = []
  p.moveTarget = null
  p.targetId = null
  p.castRemain = 0
  p.castSlot = -1
  p.castTarget = null
}

/**
 * 踏勘：走到驿站碑跟前就永久记下。每 tick 查一遍。
 *
 * 放在服务端而不是客户端，理由和自动拾取一样 —— 这是世界规则，
 * 换个客户端、标签页被降频，同一条规则都得照样成立。
 */
export function markVisitedStations(room: Room): void {
  for (const p of room.players.values()) {
    if (p.dead) continue
    const w = nearWaystation(p.x, p.y)
    if (!w || p.visited.includes(w.id)) continue
    p.visited.push(w.id)
    room.markDirty(p.id)
    room.events.push({
      type: 'notice', playerId: p.id,
      text: `踏勘了${w.name} —— 以后可以从任一驿站直达这里`,
    })
  }
}

/**
 * 发车。四道闸，顺序就是玩家最可能撞上的顺序：
 * 站在驿站前 → 目的地认得出 → 不是脚下这一座 → 踏勘过 → 钱够。
 *
 * **每一道都在服务端判。** 客户端那侧只是把按钮置灰，而按钮从来不是权限
 * ——和 tradeReady 同一条规矩。
 */
export function handleTravel(room: Room, playerId: string, to: string): void {
  const p = room.players.get(playerId)
  if (!p || p.dead) return
  const here = nearWaystation(p.x, p.y)
  if (!here) {
    room.events.push({
      type: 'notice', playerId: p.id, text: '要站在驿站碑前才能发车',
    })
    return
  }
  // 认不出的 id 只可能来自伪造的消息（协议层已经收窄过一遍）。
  // 无声拒绝会让客户端传送页点了没反应；给一句说明，也不影响任何合法目的地
  const dest = waystationOf(to)
  if (!dest) {
    room.events.push({
      type: 'notice', playerId: p.id, text: '认不出的驿站，发车取消',
    })
    return
  }
  if (dest.id === here.id) {
    room.events.push({
      type: 'notice', playerId: p.id, text: `你就在${dest.name}`,
    })
    return
  }
  if (!p.visited.includes(dest.id)) {
    room.events.push({
      type: 'notice', playerId: p.id, text: `还没到过${dest.name}，得先自己走一趟`,
    })
    return
  }
  // 用 !(>=) 而不是 (<)：NaN 与任何数比较都是 false，`NaN < fee` 会放行
  // 一次免费发车，而钱袋已经在坏状态里。非有限值一律按不够处理。
  if (!(p.wuzhu >= dest.fee)) {
    room.events.push({
      type: 'notice', playerId: p.id,
      text: `五铢不够 —— 去${dest.name}要 ${dest.fee}，你有 ${p.wuzhu}`,
    })
    return
  }
  p.wuzhu -= dest.fee
  // 发车与回城符走的是同一条传送路径，切磋也必须同样收场：
  // 人到了另一座驿站，不该还和原地那个人打着一场。
  interruptDuelOnTeleport(room, p)
  teleport(p, dest.x, dest.y)
  room.markDirty(p.id)
  room.events.push({
    type: 'notice', playerId: p.id,
    text: dest.fee > 0 ? `已到${dest.name}（车费 ${dest.fee} 五铢）` : `已到${dest.name}`,
  })
}

/**
 * 采集点的冷却。每 tick 走一次；到 0 就从表里删掉（= 长回来了）。
 * 和掉落物的 TTL 是同一套写法。
 */
export function tickGatherNodes(room: Room): void {
  for (const [id, left] of [...room.gatherCd]) {
    const next = left - 1 / TICK_RATE
    if (next <= 0) room.gatherCd.delete(id)
    else room.gatherCd.set(id, next)
  }
}

/**
 * 收一处采集点。三道闸：活着、这一处认得出、站得够近且没在冷却。
 *
 * **按 id 判而不是按「离他最近的那一处」判。** 后者在两处挨着时会收错，
 * 而客户端那边玩家点的是他看见的那一丛。id 已经在协议层收窄过。
 */
export function handleGather(room: Room, playerId: string, id: string): void {
  const p = room.players.get(playerId)
  if (!p || p.dead) return
  const n = gatherNodeOf(id)
  if (!n) return
  if (!(Math.hypot(p.x - n.x, p.y - n.y) <= GATHER_RANGE)) {
    room.events.push({ type: 'notice', playerId: p.id, text: '离得太远了' })
    return
  }
  if (room.gatherCd.has(n.id)) {
    room.events.push({ type: 'notice', playerId: p.id, text: '这一处还没长回来' })
    return
  }
  const count = GATHER_MIN + Math.floor(Math.random() * (GATHER_MAX - GATHER_MIN + 1))
  // **先放包再进冷却**：反过来的话背包满时这一处白白消失了
  if (!addItem(p, n.item, count)) {
    room.events.push({ type: 'notice', playerId: p.id, text: '背包已满，放不下' })
    return
  }
  room.gatherCd.set(n.id, GATHER_RESPAWN_S)
  // 采集类悬赏的进度。**按收到的件数记**，一次收 3 株就 +3 ——
  // 按「收了几处」记的话「采 8 份」会变成「跑 8 个点」，那是另一件事
  const bd = p.bounty ? bountyOf(p.bounty.id) : null
  if (bd && bountyCountsItem(bd, n.item)) {
    for (let i = 0; i < count; i++) bumpBounty(room, p)
  }
  room.markDirty(p.id)
  room.events.push({
    type: 'notice', playerId: p.id,
    text: `收得 ${itemName(n.item)} ×${count}`,
  })
}

/**
 * 打造。五道闸，顺序就是玩家最可能撞上的顺序：
 * 活着 → 站在铁匠前 → 这个方子认得出 → 等级够 → 材料与钱都齐。
 *
 * **材料与钱一起验、一起扣**，中间任何一步不成立就整笔不做。
 * 分两步扣的话「材料够、钱不够」会先把材料吃掉。
 */
export function handleCraft(room: Room, playerId: string, out: string): void {
  const p = room.players.get(playerId)
  if (!p || p.dead) return
  if (!nearNpc(SMITH, p.x, p.y)) {
    room.events.push({
      type: 'notice', playerId: p.id, text: `离${SMITH.name}太远了`,
    })
    return
  }
  const r = recipeOf(out)
  if (!r) return
  // NaN 等级会让 `<` 恒 false，绕过打造门槛；一律按不够处理
  if (!(p.level >= r.level)) {
    room.events.push({
      type: 'notice', playerId: p.id,
      text: `${itemName(r.out)}要 ${r.level} 级才造得出`,
    })
    return
  }
  const missingText = craftMissingText(r, p.inventory)
  if (missingText) {
    room.events.push({ type: 'notice', playerId: p.id, text: missingText })
    return
  }
  // 与前两处货币闸同口径：NaN < r.wuzhu 恒 false，会让坏钱袋白拿造物
  if (!(p.wuzhu >= r.wuzhu)) {
    room.events.push({
      type: 'notice', playerId: p.id,
      text: `五铢不够，还差 ${r.wuzhu - p.wuzhu}`,
    })
    return
  }
  // 在独立背包上先扣材料再放成品：耗尽材料能腾格，失败也不会改到原槽位。
  const crafted = { ...p, inventory: p.inventory.map((s) => ({ ...s })) }
  // 任何一种材料没扣到就整笔不做。忽略 consumeItem 的返回值的话，
  // 上面那道「材料齐了」的检查和真正扣款的口径一旦对不上，成品就白拿了。
  let paid = true
  for (const c of r.costs) {
    if (!consumeItem(crafted, c.itemId, c.count)) paid = false
  }
  if (!paid) {
    room.events.push({ type: 'notice', playerId: p.id, text: '材料没扣齐，打造取消' })
    return
  }
  if (!addItem(crafted, r.out, 1)) {
    room.events.push({ type: 'notice', playerId: p.id, text: '背包已满，放不下' })
    return
  }
  p.inventory = crafted.inventory
  p.wuzhu -= r.wuzhu
  room.markDirty(p.id)
  room.events.push({
    type: 'notice', playerId: p.id, text: `${SMITH.name}打造出了${itemName(r.out)}`,
  })
}

export function handleUseItem(room: Room, playerId: string, slot: number): void {
  const p = room.players.get(playerId)
  if (!p || p.dead) return
  const s = p.inventory[slot]
  // 背包页是按上一帧快照画的，东西被用掉后那一格已经空了；
  // 玩家再点一次不该像没点到一样 —— 明说这一格空了
  if (!s) {
    room.events.push({ type: 'notice', playerId: p.id, text: '这一格是空的' })
    return
  }

  // 判据是「有没有效果」而不是「kind 是不是 consumable」。两者由 items.ts
  // 保证同时成立，但**只查一处**才不会有一天它们对不上。
  // 背包 itemId 认不出时当作不能使用（itemName 也有未知兜底），
  // 不能读 ITEMS[未知].use 把整条消息打崩。
  if (!Object.prototype.hasOwnProperty.call(ITEMS, s.itemId)) {
    room.events.push({
      type: 'notice', playerId: p.id,
      text: `${itemName(s.itemId)}不能使用`,
    })
    return
  }
  const use = ITEMS[s.itemId].use
  if (!use) {
    room.events.push({
      type: 'notice', playerId: p.id,
      text: `${itemName(s.itemId)}不能使用`,
    })
    return
  }

  // 满血时这瓶药没有任何效果，**先判再扣**。扣了才发现回 0 点的话，
  // 玩家白白少一瓶药，而服务端还会推一条 amount 为 0 的回血事件
  if (use.kind === 'heal' && (!Number.isFinite(p.hp) || p.hp >= p.maxHp)) {
    // NaN 与任何数比较都是 false，`NaN >= maxHp` 会放行喝药，而
    // Math.min(maxHp, NaN + heal) 还是 NaN —— 白扣一瓶药、血条照样坏着
    room.events.push({
      type: 'notice', playerId: p.id,
      text: Number.isFinite(p.hp) ? '血量已满，不用喝药' : '生命状态异常，先不喝药',
    })
    return
  }

  if (!consumeSlot(p, slot, 1)) return

  switch (use.kind) {
    case 'heal': {
      const before = p.hp
      // 重伤削减「受到的治疗」，喝药也算治疗。没有重伤时乘数为 1，逐位不变
      const heal = Math.round(use.amount * healTakenMulOf(p.statuses))
      p.hp = Math.min(p.maxHp, p.hp + heal)
      room.events.push({
        type: 'heal', targetId: p.id,
        amount: p.hp - before, x: p.x, y: p.y,
      })
      break
    }
    case 'recall':
      recall(room, p)
      break
  }
  room.markDirty(p.id)
}

/**
 * 交易前的共同闸：活着、且站在货郎脚边。
 *
 * 距离**必须在服务端判**。客户端那侧只是不给按钮，而按钮从来不是权限。
 */
function tradeReady(room: Room, playerId: string): PlayerState | null {
  const p = room.players.get(playerId)
  if (!p || p.dead) return null
  if (!nearNpc(MERCHANT, p.x, p.y)) {
    room.events.push({
      type: 'notice', playerId: p.id, text: `离${MERCHANT.name}太远了`,
    })
    return null
  }
  return p
}

export function handleShopBuy(
  room: Room, playerId: string, itemId: keyof typeof STOCK, count: number,
): void {
  const p = tradeReady(room, playerId)
  if (!p) return
  // STOCK 是普通对象，'toString' 这类原型键取出是函数而非 undefined，
  // 直接 price*count 会算出 NaN 把五铢毒掉。先查自有键，与 isStockItem 同规。
  if (!Object.prototype.hasOwnProperty.call(STOCK, itemId)) return
  const price = STOCK[itemId]
  if (price === undefined) return

  // count 在协议层有 1..99 的校验，但 handler 也被测试/内部路径直接调用。
  // 非法数量算出的 cost 是 0 或 NaN，会被后面的 addItem 失败误报成「背包已满」。
  if (!Number.isInteger(count) || count < 1 || count > 99) {
    room.events.push({
      type: 'notice', playerId: p.id, text: '购买数量不对，一次买 1 到 99 件',
    })
    return
  }
  const cost = price * count
  // 与 handleTravel 同口径：NaN < cost 恒 false，会让坏钱袋白拿商品；
  // 非有限值一律按不够处理。
  if (!(p.wuzhu >= cost)) {
    room.events.push({
      type: 'notice', playerId: p.id, text: `五铢不够，还差 ${cost - p.wuzhu}`,
    })
    return
  }

  // **先放包再扣钱。** 反过来的话背包满时钱已经扣了，东西却没进来
  if (!addItem(p, itemId, count)) {
    room.events.push({ type: 'notice', playerId: p.id, text: '背包已满，放不下' })
    return
  }
  p.wuzhu -= cost
  room.events.push({
    type: 'notice', playerId: p.id,
    text: `买入 ${itemName(itemId)} ×${count}，付 ${cost} 五铢`,
  })
  room.markDirty(p.id)
}

export function handleShopSell(
  room: Room, playerId: string, slot: number, count: number,
): void {
  const p = tradeReady(room, playerId)
  if (!p) return
  const s = p.inventory[slot]
  // 与「用道具」同一条：背包页画的是上一帧，空格子再点一次要有回音
  if (!s) {
    room.events.push({ type: 'notice', playerId: p.id, text: '这一格是空的' })
    return
  }

  // BUYBACK 同样是普通对象，卖掉背包里的 'toString' 会取到函数，
  // price*count 算出 NaN 毒掉五铢。先查自有键，不收就是不收。
  if (!Object.prototype.hasOwnProperty.call(BUYBACK, s.itemId)) {
    room.events.push({
      type: 'notice', playerId: p.id, text: `${MERCHANT.name}不收${itemName(s.itemId)}`,
    })
    return
  }
  const price = BUYBACK[s.itemId]
  if (price === undefined) {
    room.events.push({
      type: 'notice', playerId: p.id, text: `${MERCHANT.name}不收${itemName(s.itemId)}`,
    })
    return
  }

  // 加完会溢出就不成交：先扣货再加钱的话，钱丢了精度、存档读回整条丢弃。
  // 守门放在扣货之前，失败时背包原封不动，不需要事后回滚
  if (!wuzhuAddSafe(p.wuzhu, price * count)) {
    room.events.push({
      type: 'notice', playerId: p.id, text: '五铢已达上限，先花掉一些再卖',
    })
    return
  }
  // 数量不够就整笔不做。部分成交会让 UI 上的数字和实际对不上，
  // 而 UI 是按上一帧的快照画的，玩家看不出自己少卖了几件。
  // 原来这里静默 return —— 点了「卖全部」没反应的话，玩家只会再点一次。
  // NaN 库存与任何数比较都 false，`NaN < count` 会跳过提示、随后
  // consumeSlot 又按 validSlot 拒掉，玩家点了「卖」却一声不响。
  if (!(s.count >= count)) {
    const held = Number.isFinite(s.count) ? Math.max(0, Math.floor(s.count)) : 0
    room.events.push({
      type: 'notice', playerId: p.id,
      text: `${itemName(s.itemId)}不够，还差 ${count - held}`,
    })
    return
  }
  if (!consumeSlot(p, slot, count)) return
  p.wuzhu += price * count
  room.events.push({
    type: 'notice', playerId: p.id,
    text: `卖出 ${itemName(s.itemId)} ×${count}，得 ${price * count} 五铢`,
  })
  room.markDirty(p.id)
}

/**
 * 换装之后重算派生值。
 *
 * **生命上限会变**，所以当前血量要跟着夹：脱掉布甲之后不夹的话，
 * 面板上会出现 180/120 这种读数，血条也会画出格。
 * 攻速与伤害基数不用在这儿存——它们每次用时从 (cls, level, 装备) 现算。
 */
function refreshDerived(p: PlayerState): void {
  p.maxHp = maxHpFor(p.cls, p.level, equipBonus(p.equipped))
  p.hp = Math.min(p.hp, p.maxHp)
}

export function handleEquip(room: Room, playerId: string, slot: number): void {
  const p = room.players.get(playerId)
  if (!p || p.dead) return
  const s = p.inventory[slot]
  // 与用道具 / 卖货同一条：背包页按上一帧画，空格再点要有回音
  if (!s) {
    room.events.push({ type: 'notice', playerId: p.id, text: '这一格是空的' })
    return
  }

  const def = equipOf(s.itemId)
  if (!def) {
    room.events.push({
      type: 'notice', playerId: p.id, text: `${itemName(s.itemId)}不是装备`,
    })
    return
  }
  // 用 !(>=) 而不是 (<)：NaN 等级与任何数比较都 false，`NaN < def.level`
  // 会放行一件本来穿不上的高阶装备。非法等级一律按不够处理。
  if (!(p.level >= def.level)) {
    room.events.push({
      type: 'notice', playerId: p.id,
      text: `${itemName(s.itemId)} 需要 ${def.level} 级`,
    })
    return
  }

  // **先把格子腾出来再放旧的回去。** 反过来的话背包满时 addItem 会失败，
  // 而那一格其实马上就要空出来 —— 换装会在背包满时莫名其妙失败
  const old = p.equipped[def.part]
  if (!consumeSlot(p, slot, 1)) return
  p.equipped[def.part] = def.id
  // **换装是一笔账，旧装备放不回背包就整笔不做。** 只判 addItem 的返回值
  // 而不管它失败的话，背包满（或这一格还剩下几件）时旧装备会被直接吞掉。
  // 回滚认的是格子对象 s 而不是下标：consumeSlot 可能把这一格 splice 掉，
  // 那时按对象把它插回原位置；格子还在就只把扣掉的那一件加回去。
  if (old !== null && !addItem(p, old, 1)) {
    if (s.count === 0) {
      // 这一格是被 consumeSlot 整格摘掉的（原来只有一件），插回去之前
      // 必须把扣掉的那一件补回来，否则背包里会留下一个 0 个的格子
      s.count = 1
      p.inventory.splice(slot, 0, s)
    } else {
      s.count += 1
    }
    p.equipped[def.part] = old
    room.events.push({
      type: 'notice', playerId: p.id, text: '背包已满，放不下换下来的装备',
    })
    return
  }
  refreshDerived(p)
  room.events.push({
    type: 'notice', playerId: p.id,
    text: `装备 ${itemName(def.id)}（${PART_NAME[def.part]}）`,
  })
  room.markDirty(p.id)
}

export function handleUnequip(room: Room, playerId: string, part: EquipPart): void {
  const p = room.players.get(playerId)
  if (!p || p.dead) return
  const id = p.equipped[part]
  if (id === null) return

  // 放不回背包就不脱。脱下来的那件没地方放，直接丢掉等于把它吞了
  if (!addItem(p, id, 1)) {
    room.events.push({ type: 'notice', playerId: p.id, text: '背包已满，脱不下来' })
    return
  }
  p.equipped[part] = null
  refreshDerived(p)
  room.events.push({
    type: 'notice', playerId: p.id, text: `卸下 ${itemName(id)}`,
  })
  room.markDirty(p.id)
}

/**
 * 悬赏牌前的共同闸。与 tradeReady 同构，但盯的是另一个 NPC——
 * 两个 NPC 各管各的距离，不共用一个「在村里」的判定。
 */
function boardReady(room: Room, playerId: string): PlayerState | null {
  const p = room.players.get(playerId)
  if (!p || p.dead) return null
  if (!nearNpc(BOARD, p.x, p.y)) {
    room.events.push({
      type: 'notice', playerId: p.id, text: '离悬赏木牌太远了',
    })
    return null
  }
  return p
}

export function handleBountyTake(room: Room, playerId: string, id: BountyId): void {
  const p = boardReady(room, playerId)
  if (!p) return
  if (p.bounty !== null) {
    room.events.push({
      type: 'notice', playerId: p.id, text: '手上已有一张悬赏，先去交差',
    })
    return
  }
  const def = bountyOf(id)
  // 木牌上只列真悬赏，坏 id 只可能来自伪造消息或撤掉的旧表项。
  // 给一句说明，别让玩家对着木牌点了没反应
  if (!def) {
    room.events.push({
      type: 'notice', playerId: p.id, text: '认不出的悬赏，接不了',
    })
    return
  }
  // 与穿戴同口径：NaN 等级不该绕过悬赏门槛
  if (!(p.level >= def.level)) {
    room.events.push({
      type: 'notice', playerId: p.id, text: `${def.title} 需要 ${def.level} 级`,
    })
    return
  }
  p.bounty = { id, killed: 0 }
  room.events.push({
    type: 'notice', playerId: p.id,
    text: `接下悬赏：${def.title}（${bountyTargetName(def)} ×${def.need}）`,
  })
  room.markDirty(p.id)
}

export function handleBountyClaim(room: Room, playerId: string): void {
  const p = boardReady(room, playerId)
  if (!p || p.bounty === null) return
  const def = bountyOf(p.bounty.id)
  if (!def) {
    // 悬赏表改过、身上那张已经不存在了。清掉而不是卡住
    p.bounty = null
    return
  }
  if (!bountyDone(p.bounty)) {
    room.events.push({
      type: 'notice', playerId: p.id,
      text: `${def.title} 还差 ${def.need - p.bounty.killed} ${bountyUnit(def)}`,
    })
    return
  }
  if (!wuzhuAddSafe(p.wuzhu, def.wuzhu)) {
    room.events.push({
      type: 'notice', playerId: p.id, text: '五铢已达上限，先花掉一些再交差',
    })
    return
  }
  p.wuzhu += def.wuzhu
  p.bounty = null
  p.stats.bounties = bumpStat(p.stats.bounties)
  room.events.push({
    type: 'notice', playerId: p.id,
    text: `交差：${def.title}，得 ${def.wuzhu} 五铢、${def.exp} 经验`,
  })
  // 经验放最后给：grantExp 可能触发升级，而升级会推自己的事件，
  // 排在「交差」那条之后读起来才是因果顺序
  grantExp(room, p.id, def.exp)
  room.markDirty(p.id)
}

/**
 * 组队邀请。**只登记一封待处理的邀请**，不立刻成队——不然任何人都能把别人
 * 拖进自己的队伍里。满员的判定在 `joinParty` 里，这里只在**接受**那一刻查
 * （邀请发出到接受之间队伍可能已经满了）。
 */
export function handlePartyInvite(room: Room, fromId: string, targetId: string): void {
  const from = room.players.get(fromId)
  const target = room.players.get(targetId)
  // 死人不能发起或接受社交：与 handleDuelRequest 同一条规矩。
  // 躺在地上的角色点邀请，对面会收到一条来自尸体的通知
  if (!from || !target || fromId === targetId || from.dead) return
  if (target.dead) {
    // 原来和「目标不存在」「自己邀自己」一起静默 return，邀请人点完按钮
    // 什么都没发生，以为发出去了。躺着的人不能接受社交，但要说清为什么。
    room.events.push({
      type: 'notice', playerId: fromId,
      text: `${target.nickname} 躺在地上，等他起来再邀请`,
    })
    return
  }
  if (room.inParty(targetId)) {
    room.events.push({
      type: 'notice', playerId: fromId, text: `${target.nickname} 已经在队伍里了`,
    })
    return
  }
  // 只保留一封邀请，后到者会顶掉先到者。原来先到那位毫无察觉，
  // 以为对方还没回应，于是一直等。告诉他邀请已经被谁顶了；
  // 已断线 / 已倒下的旧邀请人不需要这条 —— 他不处在能回应的状态。
  const previousId = room.invites.get(targetId)
  if (previousId !== undefined && previousId !== fromId) {
    const previous = room.players.get(previousId)
    if (previous && !previous.dead) {
      room.events.push({
        type: 'notice', playerId: previousId,
        text: `你给 ${target.nickname} 的组队邀请被 ${from.nickname} 顶替了`,
      })
    }
  }
  room.invites.set(targetId, fromId)
  room.events.push({
    type: 'notice', playerId: fromId, text: `已邀请 ${target.nickname}`,
  })
  room.events.push({
    type: 'notice', playerId: targetId,
    text: `${from.nickname} 邀请你组队 —— 在「组队」页里接受`,
  })
}

export function handlePartyAccept(room: Room, playerId: string): void {
  const hostId = room.invites.get(playerId)
  if (hostId === undefined) return
  const me = room.players.get(playerId)
  const host = room.players.get(hostId)
  // 邀请人可能已经断线 / 倒下了。**先判活人再消费邀请**：死了的一方
  // 都不成立，但邀请要留着 —— 三秒后复活还能接受同一封，而不是被这一次误点吞掉。
  if (!me || !host) return
  // 死者点「接受」给本人一句提示（邀请保留，复活后还能接受），别让对方干等
  if (me.dead) {
    room.events.push({ type: 'notice', playerId, text: '复活后才能接受组队邀请' })
    return
  }
  if (room.inParty(playerId)) return
  if (host.dead) {
    room.events.push({ type: 'notice', playerId, text: '邀请人倒下了，等他起来再接受' })
    return
  }
  // **先成队再消费邀请**：满员这一次接受失败，邀请要留着——空位出来后
  // 被邀请人点同一封就能进，不必让邀请人再发一遍。
  if (!room.joinParty(hostId, playerId)) {
    room.events.push({ type: 'notice', playerId, text: '那支队伍已经满了' })
    return
  }
  room.invites.delete(playerId)
  for (const id of room.partyOf(playerId)) {
    room.events.push({
      type: 'notice', playerId: id, text: `${me.nickname} 加入了队伍`,
    })
  }
}

export function handlePartyLeave(room: Room, playerId: string): void {
  if (!room.inParty(playerId)) return
  const me = room.players.get(playerId)
  const members = room.partyOf(playerId)
  const wasLeader = members[0] === playerId
  const others = members.filter((id) => id !== playerId)
  room.leaveParty(playerId)
  room.events.push({ type: 'notice', playerId, text: '已退出队伍' })
  // 队长走了才需要交代「谁接任」。队员走了队长没变，多说一句只会让人以为换人了。
  // 只剩一人时队伍已经解散，也没有队长可接任。
  const newLeaderId = wasLeader && others.length > 0 && room.inParty(others[0])
    ? room.partyOf(others[0])[0]
    : null
  const newLeader = newLeaderId ? room.players.get(newLeaderId) : null
  // 两队人走成一个，Room.leaveParty 会整支解散。剩下那位只听到「X 离开了队伍」，
  // 会继续按有队友的预期去等分账。明确说一句解散，别让人惦记一份不存在的收益。
  const disbanded = others.length > 0 && !room.inParty(others[0])
  for (const id of others) {
    room.events.push({
      type: 'notice', playerId: id, text: `${me?.nickname ?? '有人'} 离开了队伍`,
    })
    if (disbanded) {
      room.events.push({ type: 'notice', playerId: id, text: '队伍已解散' })
    }
    if (newLeader) {
      room.events.push({
        type: 'notice', playerId: id, text: `${newLeader.nickname ?? '有人'} 成为队长`,
      })
    }
  }
}

/**
 * 婉拒组队邀请。**只清自己收到的那一封**：房间按被邀请者 id 各存一封，
 * 删别人的邀请等于替别人做决定。邀请人可能已经断线（那时候邀请已被清理），
 * 所以通知只在他人还在房间里时发。
 */
export function handlePartyDecline(room: Room, playerId: string): void {
  const hostId = room.invites.get(playerId)
  if (hostId === undefined) return
  // 与 handlePartyAccept 同一条规矩：躺着的人不能做社交决定，邀请要留到复活后
  // 还能接受（tests/party.test.ts 钉住了接受路径的这条行为）。拒绝也不该例外。
  const me = room.players.get(playerId)
  if (!me || me.dead) return
  room.invites.delete(playerId)
  room.events.push({ type: 'notice', playerId, text: '已拒绝组队邀请' })
  if (room.players.has(hostId)) {
    room.events.push({
      type: 'notice', playerId: hostId,
      text: `${me?.nickname ?? '有人'} 拒绝了你的组队邀请`,
    })
  }
}

/**
 * 发起切磋。**只登记一封待处理的请求**，和组队邀请同一个套路：
 * 要对方点头才开始，所以不存在被偷袭。
 */
export function handleDuelRequest(room: Room, fromId: string, targetId: string): void {
  const from = room.players.get(fromId)
  const target = room.players.get(targetId)
  if (!from || !target || fromId === targetId) return
  if (from.dead) return
  if (target.dead) {
    // 与组队邀请同一条：躺着的人不能应战，但发起人不该对着沉默的界面干等
    room.events.push({
      type: 'notice', playerId: fromId,
      text: `${target.nickname} 躺在地上，等他起来再切磋`,
    })
    return
  }
  if (room.duelOf(fromId) || room.duelOf(targetId)) {
    room.events.push({ type: 'notice', playerId: fromId, text: '有人正在切磋中' })
    return
  }
  if (!(Math.hypot(from.x - target.x, from.y - target.y) <= DUEL_RANGE)) {
    room.events.push({
      type: 'notice', playerId: fromId, text: `离 ${target.nickname} 太远了`,
    })
    return
  }
  // 与组队邀请同一条规矩：只留一封，后到者顶掉先到者。
  // 先到那位原以为对方会应战，没人告诉他战书已经被别人取代
  const previousId = room.duelInvites.get(targetId)
  if (previousId !== undefined && previousId !== fromId) {
    const previous = room.players.get(previousId)
    if (previous && !previous.dead) {
      room.events.push({
        type: 'notice', playerId: previousId,
        text: `你向 ${target.nickname} 的切磋邀战被 ${from.nickname} 顶替了`,
      })
    }
  }
  room.duelInvites.set(targetId, fromId)
  room.events.push({
    type: 'notice', playerId: fromId, text: `已向 ${target.nickname} 邀战`,
  })
  room.events.push({
    type: 'notice', playerId: targetId,
    text: `${from.nickname} 邀你切磋 —— 在「组队」页里应战`,
  })
}

export function handleDuelAccept(room: Room, playerId: string): void {
  const fromId = room.duelInvites.get(playerId)
  if (fromId === undefined) return
  const me = room.players.get(playerId)
  const foe = room.players.get(fromId)
  // **先判活人再消费邀请**：与 handlePartyAccept / handleDuelDecline 同一条规矩。
  // 躺着的人不能应战，但邀请要留到复活后还能接受 —— 在这里提前 delete 的话，
  // 误点一次就把别人的战书吞了，发起人只能重发一遍。
  if (!me || !foe) return
  if (me.dead) {
    room.events.push({ type: 'notice', playerId, text: '复活后才能应战' })
    return
  }
  if (foe.dead) return
  // 活人真的点了一次「应战」就消费自己那封邀请（失败也不得重来）——
  // 与 socialIteration 既有契约一致；死者上面的提前 return 不走到这里，邀请保留。
  room.duelInvites.delete(playerId)
  if (room.duelOf(playerId) || room.duelOf(fromId)) return
  // 从发起到应战之间人可能走远了，这里再判一次
  if (!(Math.hypot(me.x - foe.x, me.y - foe.y) <= DUEL_RANGE)) {
    // 发起时还在射程内、应战时人已经走远了。原来只告诉应战者，
    // 挑战者对着「已邀战」的界面干等，不知道这一场已经告吹。
    room.events.push({ type: 'notice', playerId, text: '离得太远了' })
    room.events.push({
      type: 'notice', playerId: fromId,
      text: `${me.nickname} 走远了，这场切磋没打成`,
    })
    return
  }
  room.clearDuelInvites(playerId)
  room.clearDuelInvites(fromId)
  // **两边各存一份**，各自记下自己开打那一刻的血
  room.duels.set(playerId, { foeId: fromId, hp0: me.hp, remain: DUEL_MAX_S })
  room.duels.set(fromId, { foeId: playerId, hp0: foe.hp, remain: DUEL_MAX_S })
  for (const [id, other] of [[playerId, foe], [fromId, me]] as const) {
    room.events.push({
      type: 'notice', playerId: id,
      text: `切磋开始 —— 对手 ${other.nickname}（打不死人，结束后回到开打时的血）`,
    })
  }
  // 两个人打起来是全场都看得见的事，旁观者也该知道这场切磋是怎么回事
  room.noticeAll(`${me.nickname} 与 ${foe.nickname} 开始切磋`)
}

export function handleDuelLeave(room: Room, playerId: string): void {
  if (!room.duelOf(playerId)) return
  const me = room.players.get(playerId)
  for (const id of room.endDuel(playerId)) {
    room.events.push({
      type: 'notice', playerId: id, text: `${me?.nickname ?? '有人'} 收手，切磋结束`,
    })
  }
}

/**
 * 婉拒邀战。**只删自己收到的那一封**，不能调用 `clearDuelInvites(playerId)`——
 * 那个方法连自己发出去的邀战一起撤，等于替玩家收回他向别人下的战书。
 * 死人不能做社交决定：与 handlePartyDecline 同一条规矩，邀请留着等复活。
 */
export function handleDuelDecline(room: Room, playerId: string): void {
  const fromId = room.duelInvites.get(playerId)
  if (fromId === undefined) return
  const me = room.players.get(playerId)
  if (!me || me.dead) return
  room.duelInvites.delete(playerId)
  room.events.push({ type: 'notice', playerId, text: '已婉拒切磋' })
  if (room.players.has(fromId)) {
    room.events.push({
      type: 'notice', playerId: fromId, text: `${me.nickname} 婉拒了你的切磋`,
    })
  }
}

/**
 * 一条消息在线路上占多少字节。**先看字节数再解码**：一条超大消息不该先被
 * 拼成字符串再丢掉，那正是它想让服务器付的代价。
 */
function rawByteLength(data: unknown): number {
  if (typeof data === 'string') return Buffer.byteLength(data)
  if (Buffer.isBuffer(data)) return data.length
  if (Array.isArray(data)) return data.reduce((n: number, b) => n + rawByteLength(b), 0)
  if (data instanceof ArrayBuffer) return data.byteLength
  return Buffer.byteLength(String(data))
}

export interface AttachArgs {
  /**
   * 可信来源地址，见 infrastructure/clientAddress.ts。
   * 不给就按空串算 —— 那等于「所有连接共用一个桶」，只有单测会走这条
   */
  address?: string
  /** 建连与入场频率闸。不给 = 这个房间不限流 */
  limits?: ConnectionLimits
  /** 入场、失活、慢连接三条期限的计时。不给 = 不计时 */
  watch?: ConnectionWatch
}

export function attachConnection(room: Room, ws: WebSocket, args: AttachArgs = {}): void {
  let playerId: string | null = null
  let ended = false

  const sendRaw = (json: string): void => {
    if (ws.readyState === ws.OPEN) ws.send(json)
  }
  const send = (msg: ServerMsg): void => {
    sendRaw(JSON.stringify(msg))
  }

  const reject = (code: ErrorCode, message: string): void => {
    // 幂等：计时器、慢连接、消息处理可能在 close 完成前重复触发 reject，
    // 第二次绝不能再发第二条 error 或重复 close。
    if (ended) return
    ended = true
    send({ t: 'error', code, message })
    ws.close()
  }

  args.watch?.add(ws, {
    onExpire: (reason) => {
      if (reason === 'slow') {
        // 可重试（见 protocol.ts 的 errorRetry）：线路一时堵住不是客户端的错，
        // 让它按退避重连一次，回来拿一份权威首帧，比继续往堵住的队列里塞快
        reject('SLOW_CONNECTION', '发送缓冲一直清不空，先断开，请重新连接')
      } else {
        reject('NOT_JOINED', '连上之后一直没有入场')
      }
    },
  })
  // ws 的 pong 是**连接级**事件，和房间里的玩家不是一一对应 ——
  // 还没入场的连接没有玩家，所以这一条只能挂在连接上，不能挂进 tick
  ws.on('pong', () => args.watch?.markAlive(ws))

  // 这两条是**释放资源的唯一出口**：期限到点、慢连接、限流拒绝、对端掉线，
  // 最后都落到同一个 close 上。所以计时表的清理也只挂在这里，
  // 不必在每条判定分支里各删一次（漏一处就是一条永远被扫的死连接）
  ws.on('close', () => {
    ended = true
    args.watch?.drop(ws)
    if (playerId) room.removePlayer(playerId)
  })

  ws.on('error', () => {
    ended = true
    args.watch?.drop(ws)
    if (playerId) room.removePlayer(playerId)
  })

  // 建连频率闸。**在装消息处理器之前**：被挡下的连接不该还有机会解析消息、
  // 查存档、占房间名额。挡下之后仍然回一条可读的 error 再关 ——
  // 换成在 upgrade 阶段回 429 的话，浏览器那侧只拿得到一个没有原因的
  // close 事件，玩家看到的是「连不上」而不是「太频繁了，等一下再试」。
  //
  // **登记计时在这一步之前**：`close()` 只是把关闭帧排进队列，对面不理会的话
  // ws 自己要等 30 秒才销毁 socket。被拒的连接照样走入场期限那条路，
  // 十秒出头就被强关 —— 不然一波打不进来的连接能在这台机器上挂半分钟。
  if (args.limits && !args.limits.connects.take(args.address ?? '')) {
    reject('TOO_MANY_ATTEMPTS', '建连太频繁了，请等几秒再手动重试')
    return
  }

  ws.on('message', (data) => {
    // close 握手期间可能还有已解码的消息排队；error 发生时 readyState 也未必
    // 已更新。终止后的连接不能重新入场或继续修改尚未被 close 清理的角色。
    if (ended || ws.readyState !== ws.OPEN) return
    try {
      handleMessage(data)
    } catch (err) {
      // 任何一个 handle* 里的意外异常都不能穿透到这里往上抛——ws 库会把它
      // 同步冒泡到 emit('message') 的调用方，而那边没人接，会直接崩掉整个
      // Node 进程、踢光所有在线玩家。一条消息坏了只该断这一条连接。
      console.error('[net] 处理消息时抛出异常，已断开该连接：', err)
      reject('INTERNAL_ERROR', '服务器内部错误')
    }
  })

  function handleMessage(data: unknown): void {
    // 帧层还有一道更高的硬顶（WS_MAX_PAYLOAD_BYTES），那一道由 ws 自己
    // close(1009)，回不出这句话；两道之间的那一段就是为了让客户端读得到原因
    if (rawByteLength(data) > MAX_CLIENT_MSG_BYTES) {
      reject('BAD_MESSAGE', '消息超出长度上限')
      return
    }
    // 纯空白聊天在协议层仍是非法消息，但一次误粘空行不该把人踢下线。
    // 这一类按无操作丢掉；其余非法消息照旧拒绝
    if (isEmptyChatFrame(String(data))) return
    const msg = parseClientMsg(String(data))
    if (!msg) {
      reject('BAD_MESSAGE', '消息格式非法')
      return
    }

    if (msg.t === 'join') {
      if (playerId) return
      // 版本握手放在所有闸的最前面：版本对不上的页面听不懂后面任何一句话，
      // 告诉它「房间满了」只会让它按可重试的分类一直回来。
      // 缺省视为 1（引入 ver 之前的页面不会带它），见 protocol.ts
      const ver = msg.ver ?? 1
      if (ver < MIN_CLIENT_VERSION) {
        reject('VERSION_MISMATCH',
          '这个页面还是旧版本，服务器已经更新 —— 请刷新页面（Ctrl+Shift+R，Mac 上是 ⌘+Shift+R）后重新进入')
        return
      }
      if (room.isFull()) {
        reject('ROOM_FULL', '房间已满，最多 20 人')
        return
      }
      // 同一个 token 不能同时有两条活连接：两个标签页用同一份存档登录会
      // 各自建一个新玩家，断线时各自存一份档，后存的覆盖先存的，静默丢进度
      // 同凭据的入场尝试闸。**带 token 的才算**：新角色没有凭据可数，
      // 它那一侧由建连频率闸管。放在房间满之后：房间满是更便宜也更准确的
      // 拒绝，不该让门外的人把配额耗光、收到更含糊的限流错误。
      // 查待保存记录、读库、建角色都在它之后，贵的那一步仍被挡住。
      if (msg.token && args.limits && !args.limits.joins.take(msg.token)) {
        reject('TOO_MANY_ATTEMPTS', '这个角色的入场尝试太频繁了，请等几秒再手动重试')
        return
      }
      if (msg.token && [...room.clients.values()].some((c) => c.token === msg.token)) {
        reject('ALREADY_JOINED', '这个角色已经在别处登录了')
        return
      }
      const token = msg.token ?? randomUUID()
      // **待保存那一份优先于库里那一份。** 上一次断线的存档没写进去时库里是
      // 旧进度，直接读库等于让玩家回退：打完一张悬赏、断线、马上重登，悬赏白打
      const rec = msg.token ? room.saves.recover(msg.token) : null
      // 库长期不可写时离线待保存会一直堆着，堆到上限就不再放人进来：
      // 放进来意味着又多一个退场时要落盘的角色，而那份数据同样存不下去。
      // 但**先认领本人那一份再判满**：这张表可能正是被他自己的待保存记录占满的，
      // 先拒的话他永远没法把自己那条摘走，唯一的收缩路径就被堵死了。
      // 只放行 `unsaved` 的那一份 —— 它才是从待保存表里认领出来的。recover 找不到
      // 表里的记录时会回退去读库，读到的是一份早就落过库的旧档，这个人入场后
      // 离场又要占一条新的待保存记录；表满时放他进来，这个上限就形同虚设了。
      // 复用 INTERNAL_ERROR 而不是新造一个码 —— 这是服务器侧的临时故障，
      // 运维把库修好就能进，客户端对它的重试分类与其他内部错误一致
      if (rec?.unsaved !== true && room.saves.offlineFull()) {
        console.error(`[存档] 离线待保存已达上限（${room.saves.pendingCount()} 条），拒绝新入场`)
        reject('INTERNAL_ERROR', '存档暂时无法写入，请稍后再试')
        return
      }

      // 快照里的 id 每次连接重新生成；token 是凭据，绝不进快照
      const id = randomUUID()
      // 职业以存档为准：restoreProfile 不动 cls，因为 skillCds 的长度是按
      // 职业的招式数建的，得在建角色这一步就用对
      const p = newPlayer(id, msg.nickname, rec?.profile.cls ?? msg.cls, room.map)
      // 恢复顺序（解析 → 状态 → 含装备的生命上限 → 夹血）全在这一个纯函数里，
      // 见 shared/domain/player/profile.ts
      if (rec) restoreProfile(p, rec.profile)

      room.addPlayer(p, {
        id, token, send, sendRaw,
        inputQueue: [],
        lastSeqAccepted: -1,
        lastAckSeq: -1,
        // 初值给满：每 tick 只回充 4.5 条，从 0 起步会把客户端的首个输入包整批饿死
        inputBudget: MAX_INPUTS_PER_SEC,
        cmdBudget: MAX_CMDS_PER_SEC,
        chatCooldown: 0,
        actionBudget: MAX_ACTION_BURST,
      })
      // 角色真正接管成功，才把离线待保存那份摘掉（见 commitRecovery）
      room.saves.commitRecovery(msg.token)
      playerId = id
      // 入场成功，入场期限不再适用。**必须在这里标**：漏了的话一个正在玩的人
      // 会在入场期限到点时被当成「连上来什么都没说」关掉
      args.watch?.markJoined(ws)
      // 那条离线记录已经被 recover 摘走，这份还没保住的数据现在由这条在线
      // 连接负责重试。不登记的话它就没人管了：下一个落盘周期看不到它，
      // 要等玩家再做一件会 markDirty 的事才有机会写进库
      if (rec?.unsaved) room.markDirty(id)
      send({
        t: 'welcome', playerId: id, token, mapId: room.map.id,
        tickRate: TICK_RATE, ver: PROTOCOL_VERSION,
      })

      if (rec && rec.profile.cls !== msg.cls) {
        room.events.push({
          type: 'notice', playerId: id,
          text: `已恢复原有角色：${CLASSES[rec.profile.cls].name}`,
        })
      }
      return
    }

    if (!playerId) {
      reject('NOT_JOINED', '尚未加入房间')
      return
    }
    const c = room.clients.get(playerId)
    if (!c) return

    // input / chat 各有自己的配额与冷却；其余动作消息原来完全不限，
    // 一条换一条全房 notice，刷起来能放大整房带宽。超限时静默丢弃，
    // 不回 notice —— 回一条 notice 本身又是一次广播。
    if (msg.t !== 'input' && msg.t !== 'chat') {
      if (c.actionBudget !== undefined) {
        if (c.actionBudget < 1) return
        c.actionBudget -= 1
      }
    }

    switch (msg.t) {
      case 'input': {
        // 超配额只丢超出的部分，不整批丢——整批丢会让轻微超速的客户端完全卡住
        const allowed = Math.floor(c.inputBudget)
        if (allowed <= 0) return
        // 先按已收水位剔掉重发/过期的子步，再按配额截断。反过来的话
        // 一批里排在前面的旧 seq 会把配额占满，后面的新鲜命令整批饿死，
        // 而配额还照旧被扣掉 —— 一次轻微抖动就能让这一 tick 白丢输入。
        const fresh: typeof msg.inputs = []
        const seen = new Set<number>()
        for (const i of [...msg.inputs].sort((a, b) => a.seq - b.seq)) {
          if (i.seq <= c.lastSeqAccepted || seen.has(i.seq)) continue
          seen.add(i.seq)
          fresh.push(i)
        }
        const ordered = fresh.slice(0, allowed)
        c.inputBudget -= ordered.length

        // 同一批里只留最后一条 moveTo：连点鼠标时前面几条必然被后面覆盖，
        // 提前丢掉能省掉同样多次 A*（spec 12.3 的缓解手段 2）
        let lastMoveIdx = -1
        for (let i = 0; i < ordered.length; i++) {
          if (ordered[i].cmd?.type === 'moveTo') lastMoveIdx = i
        }

        for (let i = 0; i < ordered.length; i++) {
          const inp = ordered[i]
          if (inp.seq <= c.lastSeqAccepted) continue // 去重
          c.lastSeqAccepted = inp.seq

          let cmd = inp.cmd
          if (cmd?.type === 'moveTo' && i !== lastMoveIdx) cmd = null
          if (cmd !== null) {
            // 命令配额不够就只抹 cmd，保留子步 —— 丢子步会破坏 seq 与子步的 1:1
            if (c.cmdBudget >= 1) c.cmdBudget -= 1
            else cmd = null
          }
          c.inputQueue.push({ seq: inp.seq, cmd })
        }
        if (c.inputQueue.length > INPUT_QUEUE_MAX) {
          c.inputQueue.splice(0, c.inputQueue.length - INPUT_QUEUE_MAX)
        }
        break
      }
      case 'chat': {
        // 冷却中的消息原来直接 return，发送者看不到任何反馈，会以为消息丢了、
        // 于是连按发送——而重发并不缩短冷却。给一句带剩余秒数的提示，
        // 既解释为什么没发出去，也告诉玩家还要等多久。注意**不重置冷却**。
        // **每个冷却窗口只提示一次**：原来每条被拦的消息都推一条 notice，
        // 而 notice 是全房广播 —— 一个人刷屏能让全房每秒多收几百条事件。
        if (c.chatCooldown > 0) {
          if (c.chatWarnedAt === undefined) {
            c.chatWarnedAt = c.chatCooldown
            room.events.push({
              type: 'notice', playerId,
              text: `说话太快了，${c.chatCooldown.toFixed(1)} 秒后再发`,
            })
          }
          return
        }
        c.chatWarnedAt = undefined
        c.chatCooldown = CHAT_COOLDOWN_S
        const p = room.players.get(playerId)
        if (!p) return
        // text 已在 parseClientMsg 里做过截断与控制字符清洗
        room.broadcast({ t: 'chat', playerId, nickname: p.nickname, text: msg.text })
        break
      }
      case 'pickup':
        handlePickup(room, playerId, msg.dropId)
        break
      case 'useItem':
        handleUseItem(room, playerId, msg.slot)
        break
      case 'shopBuy':
        handleShopBuy(room, playerId, msg.itemId, msg.count)
        break
      case 'shopSell':
        handleShopSell(room, playerId, msg.slot, msg.count)
        break
      case 'equip':
        handleEquip(room, playerId, msg.slot)
        break
      case 'unequip':
        handleUnequip(room, playerId, msg.part)
        break
      case 'bountyTake':
        handleBountyTake(room, playerId, msg.id)
        break
      case 'bountyClaim':
        handleBountyClaim(room, playerId)
        break
      case 'travel':
        handleTravel(room, playerId, msg.to)
        break
      case 'gather':
        handleGather(room, playerId, msg.id)
        break
      case 'craft':
        handleCraft(room, playerId, msg.out)
        break
      case 'homesteadPlace':
        handleHomesteadPlace(room, playerId, msg.id, msg.gx, msg.gy)
        break
      case 'homesteadUpgrade':
        handleHomesteadUpgrade(room, playerId, msg.gx, msg.gy)
        break
      case 'homesteadRemove':
        handleHomesteadRemove(room, playerId, msg.gx, msg.gy)
        break
      case 'homesteadExpand':
        handleHomesteadExpand(room, playerId)
        break
      case 'partyInvite':
        handlePartyInvite(room, playerId, msg.id)
        break
      case 'partyAccept':
        handlePartyAccept(room, playerId)
        break
      case 'partyLeave':
        handlePartyLeave(room, playerId)
        break
      case 'partyDecline':
        handlePartyDecline(room, playerId)
        break
      case 'duelRequest':
        handleDuelRequest(room, playerId, msg.id)
        break
      case 'duelAccept':
        handleDuelAccept(room, playerId)
        break
      case 'duelDecline':
        handleDuelDecline(room, playerId)
        break
      case 'duelLeave':
        handleDuelLeave(room, playerId)
        break
    }
  }
}
