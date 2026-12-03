import { CLASSES, attackCdFor, attackRangeOf } from '../shared/classes'
import {
  MAX_ACTION_BURST, MAX_ACTIONS_PER_SEC, MAX_CMDS_PER_SEC, MAX_INPUTS_PER_SEC,
  MOB_R, PICKUP_RANGE, RANGE_SLACK, SIM_DT,
  SUBSTEPS_PER_TICK, TICK_DT, TICK_RATE, expToNext,
} from '../shared/constants'
import { stepMob, stepPlayer, type StepCtx } from '../shared/sim'
import type {
  DropNet, FieldNet, MobNet, PlayerNet, ProjNet, SelfNet, ServerMsg, StatusNet,
} from '../shared/protocol'
import type { StatusInstance } from '../shared/status'
import type {
  DropState, FieldState, Input, MobState, PlayerState, ProjectileState, Waypoint,
} from '../shared/types'
import { equipBonus } from '../shared/equip'
import { cullAoi, withinAoi } from '../shared/aoi'
import { gatherNodeOf } from '../shared/gather'
import type { ClientCtx, Room } from './room'
import {
  applyMobStatusTick, applyPlayerStatusTick,
  regenAll, resolveMobAttack, resolveMobSlam, resolvePlayerAction,
  stepFields, stepProjectiles, tickDuels,
} from './combatResolve'
import { grabDrop, markVisitedStations, tickGatherNodes } from './net'

/**
 * 取本子步该用的输入。队列空了**不再沿用上一条**——
 * 横版时代那么做是为了让按住的方向键在丢包时继续生效；
 * 命令式输入下重放一条 moveTo 会重新寻路，而移动状态本来就存在
 * PlayerState.path 里，缺输入的子步照常沿路径走就是对的。
 */
function nextInput(c: ClientCtx): Input {
  const queued = c.inputQueue.shift()
  if (queued) {
    c.lastAckSeq = queued.seq
    return queued
  }
  return { seq: c.lastAckSeq, cmd: null }
}

/**
 * 广播一次出招，客户端据此给远端玩家播特效。
 * 只在这一处推：resolvePlayerAction 里那些 return 掉的情况（死亡、没学会技能）
 * 不该有表现，所以守卫条件与它保持一致。
 */
function pushCastEvent(
  room: Room, p: PlayerState, slot: number,
  tx?: number, ty?: number,
): void {
  if (p.dead) return
  const r2 = (v: number) => Math.round(v * 100) / 100
  room.events.push({
    type: 'cast',
    playerId: p.id,
    cls: p.cls,
    slot,
    x: r2(p.x),
    y: r2(p.y),
    facing: Math.round(p.facing * 1000) / 1000,
    ...(tx !== undefined && ty !== undefined ? { tx: r2(tx), ty: r2(ty) } : {}),
  })
}

function applyInputs(room: Room): void {
  for (const [id, p] of room.players) {
    const c = room.clients.get(id)
    if (!c) continue
    const cfg = CLASSES[p.cls]
    // ctx 每 tick 建一次，targetPos 在子步循环里刷新。
    // attackCd 取自 level，而 level 可能在本 tick 内因升级变化——现在无所谓，
    // 因为 ATTRS_GROWTH 的敏捷成长是 0，攻速与等级无关（tests/attrs.test.ts 钉着）。
    // 哪天给敏捷开了成长，这一行要挪进下面的子步循环。
    const ctx: StepCtx = {
      dt: SIM_DT,
      map: room.map,
      speed: cfg.speed,
      // **装备那份必须带上**：客户端的 Reconciler 是带着算的，
      // 这边不带就成了两端算出两个攻速，纠偏距离不再恒为 0
      attackCd: attackCdFor(p.cls, p.level, equipBonus(p.equipped)),
      // skillCd 与 castTime 不在 ctx 里了：按槽位从 CLASSES 现算
      attackRange: attackRangeOf(p.cls),
      // **服务端这一侧才有容差**，客户端填 0（见 client/net/Reconciler.ts）。
      // 客户端判射程用的是插值出来的怪位置，比这边旧一个 INTERP_DELAY_MS，
      // 不宽这一档就会出现「挥了一下、怪不掉血」。见 constants.ts 的 RANGE_SLACK
      rangeSlack: RANGE_SLACK,
      targetPos: null,
    }
    for (let i = 0; i < SUBSTEPS_PER_TICK; i++) {
      // 锁定的可能是怪，也可能是切磋对手。**两种都要解析**：只查怪的话，
      // 切磋时锁定对方会被立刻清空，人根本走不过去
      const foeId = room.duelOf(p.id)?.foeId
      const t = p.targetId
        ? (room.mobs.get(p.targetId) ?? (p.targetId === foeId ? room.players.get(p.targetId) : undefined))
        : undefined
      if (p.targetId && (!t || t.dead)) p.targetId = null
      ctx.targetPos = t && !t.dead ? { x: t.x, y: t.y } : null

      const input = nextInput(c)
      for (const a of stepPlayer(p, input.cmd, ctx)) {
        // DoT / 再生的一跳。走在出招分支之前 —— 它不是一次出招，
        // 不该进 which / pushCastEvent 那条路
        if (a.type === 'statusTick') {
          applyPlayerStatusTick(room, p, a)
          continue
        }
        // castDone 是蓄气结束的那一步，与无蓄气的 skill 一样按技能结算。
        // 普攻用 slot = -1 表示「不是技能栏里的招」
        const slot = a.type === 'attack' ? -1 : a.slot
        const tx = a.type === 'attack' ? undefined : a.tx
        const ty = a.type === 'attack' ? undefined : a.ty
        resolvePlayerAction(room, p, slot, tx, ty)
        pushCastEvent(room, p, slot, tx, ty)
      }
    }
  }
}

/** 取 2D 距离最近的活着的玩家。x/y 已经是圆心，不用再加半宽 */
export function nearestPlayer(room: Room, m: MobState): Waypoint | null {
  let best: Waypoint | null = null
  let bestD = Infinity
  for (const p of room.players.values()) {
    if (p.dead) continue
    const dx = p.x - m.x
    const dy = p.y - m.y
    // 欧氏距离不小于任一轴的绝对差：一轴已经拉开到 bestD 之外，就不可能更近，
    // 省下这次开方。满房 20 人 × 40 怪 × 每 tick 3 子步，省掉的是大头。
    // 非有限坐标的 abs 比较为 false，会照旧落到 hypot 上，行为不变。
    if (Math.abs(dx) >= bestD || Math.abs(dy) >= bestD) continue
    const d = Math.hypot(dx, dy)
    if (d >= bestD) continue
    bestD = d
    best = { x: p.x, y: p.y }
  }
  return best
}

/**
 * 怪与怪之间的分离推挤。**只在服务端做**：客户端对怪只做插值不做预测，
 * 所以这纯粹是表现，防止一群怪叠成一个。
 * 按 id 排序保证遍历顺序确定，不然同一帧的结果会随 Map 插入顺序变。
 */
function separateMobs(room: Room): void {
  const list = [...room.mobs.values()]
    .filter((m) => !m.dead)
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  const min = MOB_R * 2
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i]
      const b = list[j]
      const dx = b.x - a.x
      const dy = b.y - a.y
      // 欧氏距离不小于任一轴的绝对差：只要一轴已经拉开了 min，就绝不可能
      // 需要分离，省下这一次开方。满房 40 怪时这里原本每 tick 要开方 780 次。
      if (Math.abs(dx) >= min || Math.abs(dy) >= min) continue
      const d = Math.hypot(dx, dy)
      if (d >= min || d < 0.001) continue
      const push = (min - d) / 2
      a.x -= (dx / d) * push
      a.y -= (dy / d) * push
      b.x += (dx / d) * push
      b.y += (dy / d) * push
    }
  }
}

function stepMobs(room: Room): void {
  for (const m of room.mobs.values()) {
    for (let i = 0; i < SUBSTEPS_PER_TICK; i++) {
      // 前一子步的攻击可能杀死目标；下一步必须重新选活人，不能追着尸体。
      const target = nearestPlayer(room, m)
      for (const a of stepMob(m, SIM_DT, room.map, target)) {
        if (a.type === 'statusTick') applyMobStatusTick(room, m, a)
        else if (a.type === 'slam') resolveMobSlam(room, m)
        else resolveMobAttack(room, m)
      }
    }
  }
  separateMobs(room)
}

function mobNet(m: MobState): MobNet {
  return {
    id: m.id, type: m.type,
    x: Math.round(m.x * 100) / 100,
    y: Math.round(m.y * 100) / 100,
    // 弧度取三位小数：取整会把朝向抹成 8 个方向
    facing: Math.round(m.facing * 1000) / 1000,
    hp: m.hp, maxHp: m.maxHp,
    elite: m.elite,
    // 起手只有精英会大于 0；取两位小数就够画那个圈
    windup: Math.round(m.windup * 100) / 100,
    anim: m.anim, dead: m.dead,
    statuses: statusList(m.statuses),
  }
}

/** remain 保留两位小数就够画倒计时；acc 不发（见 shared/status.ts） */
function statusNet(s: StatusInstance): StatusNet {
  return { id: s.id, remain: Math.round(s.remain * 100) / 100, mag: s.mag, stacks: s.stacks }
}

/** 逐项转换状态列表。for 循环代替 statuses.map，省掉每实体每 tick 的闭包分配 */
function statusList(list: StatusInstance[]): StatusNet[] {
  const out: StatusNet[] = []
  for (const s of list) out.push(statusNet(s))
  return out
}

function fieldNet(f: FieldState): FieldNet {
  return {
    id: f.id,
    x: Math.round(f.x * 100) / 100,
    y: Math.round(f.y * 100) / 100,
    radius: f.radius,
    kind: f.kind,
  }
}

function projNet(pr: ProjectileState): ProjNet {
  return {
    id: pr.id, kind: pr.kind,
    x: Math.round(pr.x * 100) / 100,
    y: Math.round(pr.y * 100) / 100,
  }
}

const SAVE_EVERY_TICKS = 10 * TICK_RATE // 每 10 秒批量落盘一次

/**
 * 这一轮批量落盘最多花多久（毫秒）。
 *
 * 落盘是同步的，就跑在这个 tick 里 —— 花掉多久，整个世界就停多久。
 * 健康时一轮满房 20 条实测约 1ms，所以这个预算平时碰不到；它防的是
 * 库被锁住那种情况：不设预算的话一轮要等 20 次 busy 超时，世界跟着卡住，
 * 而代价本来只是「这一轮少写几条」。取 500ms —— 落盘周期是 10 秒，
 * 最坏也只占其中 5%，而失败的记录留着下一轮接着写。
 */
const SAVE_BUDGET_MS = 500

/**
 * 到点就把待保存的都试一遍。**清理由协调者按每条的成败决定**，这里不碰。
 *
 * 原来这儿是「逐个 flush 之后无条件 dirty.clear()」，于是磁盘满了一次
 * 那一批人的进度就永久消失了：集合被清空，就算磁盘下一秒恢复，
 * 没有新操作就不会再试第二次。现在失败的记录留着，下一个周期照样在。
 */
function flushDirty(room: Room): void {
  if (room.tick % SAVE_EVERY_TICKS !== 0) return
  room.saves.flush({ budgetMs: SAVE_BUDGET_MS })
}

function expireDrops(room: Room): void {
  // 直接遍历 Map：JS 允许在 for..of 里删除当前项，不必先拷一份数组。
  // 每 tick 省掉一次数组分配与 values() 调用（掉落常常为空表）。
  for (const [, d] of room.drops) {
    d.ttl -= TICK_DT
    if (d.ttl <= 0) room.drops.delete(d.id)
  }
}

/**
 * 自动拾取：有主的掉落，拥有者或他的队友走进 PICKUP_RANGE 就自己进包。
 *
 * 放在服务端而不是客户端定时器里，是因为「东西自己进包」是世界规则：
 * 标签页被浏览器降频、或者换一个客户端，同一条规则都得照样成立。
 * 队伍成员也只有服务端知道（partyIdOf 不进快照）。
 *
 * 候选按（距离，id）排好，从最近的开始试。**最近的人背包满不是放弃**：
 * 他后面还有空间的队友照样该把东西收走，不然这件东西会一直躺到 40 秒后消失。
 * 并列取 id 字典序小的 —— Map 的迭代顺序不该决定东西归谁。
 * 背包满的那次一声不响：它下个 tick 还会重试，提示就是每秒 10 条刷屏；
 * 玩家按一下 C 仍然会看到「背包已满」。
 */
export function autoPickup(room: Room): void {
  // 地上没有掉落时每 tick 的这次展开纯属浪费（开局的绝大多数 tick 都如此）。
  if (room.drops.size === 0) return
  for (const d of [...room.drops.values()]) {
    if (!d.ownerId) continue
    const candidates: { p: PlayerState; dist: number }[] = []
    for (const id of room.partyOf(d.ownerId)) {
      const p = room.players.get(id)
      if (!p || p.dead) continue
      const dist = Math.hypot(d.x - p.x, d.y - p.y)
      if (dist > PICKUP_RANGE) continue
      candidates.push({ p, dist })
    }
    // 0/1 个候选时排序是纯无用功：没组队时 partyOf 就是 [自己]，而掉落
    // 常常出现在没人附近的地方。跳过这一次 sort，结果完全不变（单元素
    // 数组排不排都一样；空数组连比较器都不会被调用）。
    if (candidates.length > 1) {
      candidates.sort((a, b) => (
        a.dist - b.dist || (a.p.id < b.p.id ? -1 : a.p.id > b.p.id ? 1 : 0)
      ))
    }
    for (const { p } of candidates) {
      if (grabDrop(room, p, d) !== 'ok') continue
      room.events.push({
        type: 'pickup', playerId: p.id, dropId: d.id, itemId: d.itemId,
      })
      break
    }
  }
}

function dropNet(d: DropState): DropNet {
  return { id: d.id, itemId: d.itemId, count: d.count, x: d.x, y: d.y }
}

function refillBudgets(room: Room): void {
  for (const c of room.clients.values()) {
    // 配额要是被算成 NaN / Infinity，Math.min 会把它永久钉死在非有限值上，
    // 这条连接从此再也收不到输入或命令。回充前先归零，让下一 tick 正常恢复。
    if (!Number.isFinite(c.inputBudget)) c.inputBudget = 0
    if (!Number.isFinite(c.cmdBudget)) c.cmdBudget = 0
    if (c.actionBudget !== undefined) {
      if (!Number.isFinite(c.actionBudget)) c.actionBudget = MAX_ACTION_BURST
      c.actionBudget = Math.min(
        MAX_ACTION_BURST, c.actionBudget + MAX_ACTIONS_PER_SEC * TICK_DT,
      )
    }
    c.inputBudget = Math.min(MAX_INPUTS_PER_SEC, c.inputBudget + MAX_INPUTS_PER_SEC * TICK_DT)
    c.cmdBudget = Math.min(MAX_CMDS_PER_SEC, c.cmdBudget + MAX_CMDS_PER_SEC * TICK_DT)
    c.chatCooldown = c.chatCooldown > TICK_DT ? c.chatCooldown - TICK_DT : 0
  }
}

function playerNet(p: PlayerState): PlayerNet {
  return {
    id: p.id, nickname: p.nickname, cls: p.cls,
    x: Math.round(p.x * 100) / 100,
    y: Math.round(p.y * 100) / 100,
    vx: Math.round(p.vx), vy: Math.round(p.vy),
    facing: Math.round(p.facing * 1000) / 1000,
    hp: p.hp, maxHp: p.maxHp, level: p.level,
    kills: p.stats.kills,
    anim: p.anim, dead: p.dead,
    statuses: statusList(p.statuses),
    respawn: Math.round(p.respawn * 100) / 100,
  }
}

/**
 * 快照里**所有人都一样**的那部分。每 tick 算一次。
 *
 * 原来这五个数组是在 buildSnapshot 里算的，而 buildSnapshot 每个客户端调一次
 * —— 八个人就是八遍同样的 map，其中七遍是白干的（O(人数²)）。
 * 逐客户端不同的只有 `self` 与 `ackSeq`。
 */
/** 直接遍历 Map 产出结果数组：原来的 [...values()].map 每次都多造一条中间数组 */
function mapValues<T, R>(m: Map<string, T>, fn: (v: T) => R): R[] {
  const out: R[] = []
  for (const v of m.values()) out.push(fn(v))
  return out
}

export function buildWorld(room: Room): {
  tick: number
  players: PlayerNet[]
  mobs: MobNet[]
  drops: DropNet[]
  projectiles: ProjNet[]
  fields: FieldNet[]
  gathered: string[]
} {
  return {
    tick: room.tick,
    players: mapValues(room.players, playerNet),
    mobs: mapValues(room.mobs, mobNet),
    drops: mapValues(room.drops, dropNet),
    projectiles: mapValues(room.projectiles, projNet),
    fields: mapValues(room.fields, fieldNet),
    // 只发**冷却中**的那几处，见 protocol.ts 上 gathered 的说明
    gathered: [...room.gatherCd.keys()],
  }
}

/** buildWorld 的返回值。cullWorld 进出都是它 */
export type World = ReturnType<typeof buildWorld>

/**
 * 把世界那份裁到某个人看得见的范围。
 *
 * **players 整份带过去，不裁。** SelfNet.party 只发队友 id、昵称要回 players
 * 里查，战绩榜同样遍历 players —— 两处都建立在「同一个房间的玩家全在快照里」
 * 这条上（见 protocol.ts 上 party 的说明）。裁掉远处的人会让队友栏出现空名字、
 * 榜上少人，而人数本来就有 ROOM_CAPACITY = 20 顶着，省不出多少字节。
 *
 * 另四类实体是纯粹的场景内容，看不见就没有任何用途，全部按 AOI_RADIUS 裁。
 * 顺带的效果是小地图上只标得出附近的怪 —— 那本来也更像小地图该有的样子。
 */
export function cullWorld(world: World, px: number, py: number): World {
  return {
    tick: world.tick,
    players: world.players,
    mobs: cullAoi(world.mobs, px, py),
    drops: cullAoi(world.drops, px, py),
    projectiles: cullAoi(world.projectiles, px, py),
    fields: cullAoi(world.fields, px, py),
    // 采集点是静态的，裁的时候按它自己的坐标查表 —— 快照里只有 id
    gathered: world.gathered.filter((id) => {
      const n = gatherNodeOf(id)
      return n !== null && withinAoi(px, py, n.x, n.y)
    }),
  }
}

/** 只发给本人的那部分 */
export function buildSelf(room: Room, clientId: string): SelfNet {
  const me = room.players.get(clientId)!
  return {
    exp: me.exp,
    expNext: expToNext(me.level),
    wuzhu: me.wuzhu,
    attackCd: me.attackCd,
    skillCds: [...me.skillCds],
    castRemain: me.castRemain,
    // 容器一律拷贝：快照是发给别人的东西，不该和房间里的真人共享引用。
    // skillCds / moveTarget 一直是大拷贝，这几个是漏的——与 profileOf、
    // clonePlayer 同一条规矩（见 tests/buildSelf.test.ts 对 moveTarget 的断言）。
    inventory: me.inventory.map((s) => ({ ...s })),
    equipped: { ...me.equipped },
    bounty: me.bounty ? { ...me.bounty } : null,
    visited: [...me.visited],
    // 嵌套容器同样拷一层：快照不该和房间里的真人共享数组
    homestead: {
      buildings: me.homestead?.buildings?.map((b) => ({ ...b })) ?? [],
      expansions: Number.isSafeInteger(me.homestead?.expansions)
        ? (me.homestead?.expansions as number) : 0,
    },
    stats: { ...me.stats },
    // 没组队时发空数组而不是 [自己]，见 SelfNet.party 的说明
    party: room.inParty(clientId) ? room.partyOf(clientId) : [],
    invitedBy: room.invites.get(clientId) ?? null,
    duelFoe: room.duelOf(clientId)?.foeId ?? null,
    duelInvitedBy: room.duelInvites.get(clientId) ?? null,
    targetId: me.targetId,
    moveTarget: me.moveTarget ? { ...me.moveTarget } : null,
  }
}

/**
 * 一个客户端的完整快照。**留着是因为 tests 与 scripts 有调用点**；
 * runTick 走的是 buildWorld + buildSelf 那条（世界那份只算一次）。
 */
export function buildSnapshot(room: Room, clientId: string): ServerMsg {
  const c = room.clients.get(clientId)!
  const me = room.players.get(clientId)!
  return {
    t: 'snapshot',
    ackSeq: c.lastAckSeq,
    self: buildSelf(room, clientId),
    ...cullWorld(buildWorld(room), me.x, me.y),
  }
}

export function runTick(room: Room): void {
  room.tick++
  refillBudgets(room)
  applyInputs(room)
  stepMobs(room)
  stepProjectiles(room)
  stepFields(room)
  // stepRegens 没了：再生变成了 PlayerState.statuses 里的一条，
  // 它的跳由 stepPlayer 吐出 statusTick、applyInputs 里结算
  tickDuels(room)
  markVisitedStations(room)
  tickGatherNodes(room)
  regenAll(room)
  expireDrops(room)
  // 在快照之前：这一 tick 捡走的东西不该再出现在这一帧的地面上
  autoPickup(room)

  // 世界那份只算一次；逐客户端补 self / ackSeq，再按各自的位置裁一遍视野。
  // 裁剪是 O(人数 × 实体数) 的距离比较，比重新 map 一遍便宜一个量级。
  // 空房（开局尚未有人、或全员掉线到停机）没有人收快照，整份世界不必构建。
  if (room.clients.size > 0) {
    const world = buildWorld(room)
    for (const [id, c] of room.clients) {
      const me = room.players.get(id)
      if (!me) continue
      c.send({
        t: 'snapshot', ackSeq: c.lastAckSeq, self: buildSelf(room, id),
        ...cullWorld(world, me.x, me.y),
      })
    }
  }
  // 一 tick 一条，而不是一条事件一条消息 —— 见 protocol.ts 上 `events` 的说明
  if (room.events.length > 0) room.broadcast({ t: 'events', evs: room.events })
  // 广播之后才清空。放在 tick 开头清会丢掉 WS 回调里产生的事件——
  // handlePickup / handleUseItem 跑在两个 tick 之间，它们 push 的
  // learn / notice 会在广播前就被抹掉。
  room.events = []

  flushDirty(room)
}
