import {
  CLASSES, damageOf, maxHpFor, moveOf, powerFor, type AttackSpec,
} from '../shared/classes'
import {
  DROP_SCATTER_R, DROP_TTL_S, KNOCKBACK_STUN_S,
  MOB_R, MOB_RESPAWN_S, OUT_OF_COMBAT_S, PLAYER_R, PLAYER_RESPAWN_S,
  REGEN_INTERVAL_S, SIM_DT, SUBSTEPS_PER_TICK, TICK_DT, expToNext,
} from '../shared/constants'
import { rollDrops } from './spawner'
import { circlesOverlap, inLine, inRange, pickHealTarget } from '../shared/combat'
import { equipBonus } from '../shared/equip'
import { bumpStat } from '../shared/stats'
import { blocked, type MapDef } from '../shared/map'
import { ELITE, MOBS, eliteAtkOf, SLAM_MUL, SLAM_RADIUS,
} from '../shared/mobs'
import { stepProjectile } from '../shared/sim'
import {
  STATUSES, applyStatus, damageTakenMulOf, healTakenMulOf, attrPenaltyOf, damageDealtMulOf, consumeAbsorb, absorbOf,
  type StatusApply, type StatusInstance, type StatusTick,
} from '../shared/status'
import { attrsOf, sumAttrs, type DmgType } from '../shared/attrs'
import { critMultiplierOf, forcedCritFromStatuses, resolveCrit } from '../shared/crit'
import {
  bountyCountsMob, bountyOf, bountyUnit,
} from '../shared/bounty'
import { PARTY_SHARE_RANGE, partyShare } from '../shared/party'
import { regenTickAmount } from '../shared/regen'
import { duelDamage, duelOver } from '../shared/duel'
import type {
  FieldState, MobState, MobType, PlayerState, ProjectileState,
} from '../shared/types'
import type { Room } from './room'
import { clampToRange as aimAt } from '../shared/aim'
import { projectileCanHit } from '../shared/proj'

/**
 * 把一招的 applies 落到目标身上。**招式与状态系统的唯一衔接点**——
 * 玩家的招式、弹丸的命中、怪的攻击三条路都走这里。
 */
/**
 * 玩家这一击的伤害基数。装备加成与「衰弱」属性削减都在这里现算——
 * 属性不进协议、状态也不进协议，两端都从 level/equipped/statuses 推同一份。
 */
function playerPower(p: PlayerState, dmgType: DmgType): number {
  return powerFor(
    p.cls, p.level, dmgType, equipBonus(p.equipped), attrPenaltyOf(p.statuses),
  )
}

/**
 * 玩家这一击的最终伤害：属性（含衰弱）→ 招式倍率 → 无力削减。
 * 与受伤乘数（玄盾）分属两个方向：一个看施法者身上的状态，一个看承受者身上的。
 */
function playerDamage(p: PlayerState, dmgType: DmgType, dmgMul: number): number {
  const raw = damageOf(playerPower(p, dmgType), dmgMul)
  return Math.max(0, Math.round(raw * damageDealtMulOf(p.statuses)))
}

/** 必暴招式的暴击倍率：等级属性 + 装备 + 状态削减，与出招伤害同一套有效属性 */
export function playerCritMultiplier(p: PlayerState): number {
  const base = sumAttrs(attrsOf(p.cls, p.level), equipBonus(p.equipped))
  return critMultiplierOf(sumAttrs(base, attrPenaltyOf(p.statuses)))
}

/**
 * 把一批 applies 挂到目标身上。导出供单测直接验坏列表守门 ——
 * 招式表里的 applies 是外部数据，坏条目不该让整次结算抛错。
 */
export function applyAll(
  target: { statuses: StatusInstance[] }, list: StatusApply[] | undefined,
): void {
  if (!target || typeof target !== 'object' || !Array.isArray(list)) return
  // mag 原样透传（可能是 undefined），让 applyStatus 按 effect 决定缺省：
  // 在这里补 `?? 0` 会把 moveMul 的缺省 1 覆盖成 0，中招的人直接被钉在原地。
  for (const a of list) {
    if (!a || typeof a !== 'object' || typeof a.id !== 'string') continue
    applyStatus(target.statuses, a.id, a.duration, a.mag)
  }
}

/** 判落点能不能放东西时给的半径。掉落物没有碰撞体，取那个 14px 方块的半宽 */
const DROP_R = 7

/**
 * 一个玩家能不能接受施法者的友方支援（治疗 / 增益 / 驱散）。
 * 与单体治疗同一套规则：施法者在切磋中只能帮自己；施法者在场外时，
 * 任何正在切磋的人都是局外人，不能隔着场次被奶、被加盾、被清毒。
 * 抽成一处是因为五个友方原型各自写一份的话，迟早有一份漏掉切磋判断。
 */
function canReceiveSupport(room: Room, caster: PlayerState, other: PlayerState): boolean {
  if (other.dead) return false
  if (room.duelOf(caster.id)) return other.id === caster.id
  return !room.duelOf(other.id)
}

/**
 * 施法者当前的切磋对手。**没在切磋时返回 null**，于是下面几段新增的循环体
 * 一次都不会执行 —— 不在切磋中的战斗结算与从前逐位相同。
 */
function duelFoe(room: Room, p: PlayerState): PlayerState | null {
  const d = room.duelOf(p.id)
  if (!d) return null
  const foe = room.players.get(d.foeId)
  return foe && !foe.dead ? foe : null
}

/**
 * 切磋里打对手一下。血最低到 DUEL_MIN_HP，到了就判结束。
 * 不走 hurtPlayer：那条路会把人打到 0 血、触发死亡与复活。
 */
function hurtDuel(room: Room, target: PlayerState, amount: number): void {
  // 与打怪一致，命中时双方都入战，避免单方面输出仍在脱战回血。
  const attacker = duelFoe(room, target)
  if (attacker) attacker.combat = OUT_OF_COMBAT_S
  target.combat = OUT_OF_COMBAT_S
  // 切磋里挨打同样吃减伤（玄盾）。先按乘数缩伤害，再走 duelDamage 的下限夹血，
  // 顺序不能颠倒：先把血夹到 1 再打折，会让 0.5 倍伤害也恰好把人打到认输线。
  const scaled = Math.max(0, Math.round(amount * damageTakenMulOf(target.statuses)))
  // 唤灵之盾先于血量吸收，切磋里也一样；盾吃满时 duelDamage 收到 0，不扣血
  const absorbed = consumeAbsorb(target.statuses, scaled)
  const toHp = scaled - absorbed
  if (absorbed > 0) {
    room.events.push({
      type: 'notice', playerId: target.id, text: `唤灵之盾吸收了 ${absorbed} 点伤害`,
    })
  }
  const real = duelDamage(target.hp, toHp)
  if (real > 0) {
    target.hp -= real
    room.events.push({
      type: 'damage', targetKind: 'player', targetId: target.id,
      amount: real, x: target.x, y: target.y,
    })
  }
  if (!duelOver(target.hp)) return
  // 还原要在报「谁赢了」之前：endDuel 会把血改回去，
  // 而提示文本里不该出现一个马上就要被覆盖的血量
  const loser = target.nickname
  for (const id of room.endDuel(target.id)) {
    room.events.push({
      type: 'notice', playerId: id, text: `切磋结束 —— ${loser} 认输`,
    })
  }
  // 旁观者只从 endDuel 收到一句笼统的「切磋结束」，不知道谁赢了。
  // 与「切磋时间到」那一条全场播报同一条规矩：把胜负名字带出去
  room.noticeAll(`${attacker?.nickname ?? '有人'} 击败了 ${loser}，切磋结束`)
}

export function hurtMob(room: Room, m: MobState, amount: number, byId: string): number {
  // 0 / 负 / 非有限伤害不是「一次命中」：不该刷 0 点飘字，也不该把双方拖进战斗。
  // 状态跳 mag=0（中毒被清干净但状态还没到期）与脏存档都会走到这条。
  if (!Number.isFinite(amount) || amount <= 0) return 0
  if (m.dead) return 0
  // **打人也算进战斗**。只算挨打的话，站着输出的远程职业永远在回血
  const attacker = room.players.get(byId)
  if (attacker) attacker.combat = OUT_OF_COMBAT_S
  m.combat = OUT_OF_COMBAT_S
  // 与玩家受击同一条规则：先按易伤/玄盾乘数缩放，再由盾吸收，最后才扣血
  const raw = Math.max(0, Math.round(amount * damageTakenMulOf(m.statuses)))
  const absorbed = consumeAbsorb(m.statuses, raw)
  const real = raw - absorbed
  if (absorbed > 0 && attacker) {
    room.events.push({
      type: 'notice', playerId: attacker.id, text: `唤灵之盾吸收了 ${absorbed} 点伤害`,
    })
  }
  if (real <= 0) return 0
  const dealt = Math.min(m.hp, real)
  m.hp = Math.max(0, m.hp - real)
  m.lastHitBy = byId
  room.events.push({
    type: 'damage', targetKind: 'mob', targetId: m.id,
    amount: real, x: m.x, y: m.y,
  })
  if (m.hp === 0) killMob(room, m, byId)
  // 返回**实际扣血**，供吸血按伤害结算（盾吸收 / 溢出部分不算吸血来源）
  return dealt
}

/**
 * 一次击杀的经验怎么发。
 *
 * 单人时与从前逐位相同（`partyShare(n=1)` 原样返回）——组队这一轮不能悄悄
 * 改掉单人的收益。组了队则按**在场**的队友数分账：死了的、离得太远的都不算，
 * 而且**分母也跟着变**，不然队友挂机会白白稀释掉杀怪那个人的收益。
 *
 * 「队友没出手也算」是有意的：远程职业永远抢不到最后一下，按最后一击发经验
 * 等于让组队变成负收益。
 */
export function grantKillExp(
  room: Room, killerId: string, amount: number, mx: number, my: number,
): void {
  const killer = room.players.get(killerId)
  if (!killer || killer.dead) return
  // **击杀者永远算，不看距离。** 距离筛只对队友生效——中毒致死、弹丸飞出去
  // 之后跑开、隔着半张图放的箭阵，都会让击杀者离尸体很远，
  // 按距离筛掉他等于「打死了却什么都没拿到」。
  // 单趟筛队友：原来的 filter/map/filter 造三条中间数组；这里只留一条。
  const mates: PlayerState[] = []
  for (const id of room.partyOf(killerId)) {
    if (id === killerId) continue
    const p = room.players.get(id)
    if (!p || p.dead) continue
    const dx = p.x - mx
    const dy = p.y - my
    // 一轴已超出分账半径时欧氏距离必然超出，省下开方；
    // 非有限落到原来的 !(hypot<=R) 守门，仍然排除。
    if (Math.abs(dx) > PARTY_SHARE_RANGE || Math.abs(dy) > PARTY_SHARE_RANGE) continue
    if (!(Math.hypot(dx, dy) <= PARTY_SHARE_RANGE)) continue
    mates.push(p)
  }
  const each = partyShare(amount, mates.length + 1)
  grantExp(room, killerId, each)
  for (const p of mates) grantExp(room, p.id, each)
}

export function grantExp(room: Room, playerId: string, amount: number): void {
  const p = room.players.get(playerId)
  // 非有限经验不能进累加：NaN 会把经验毒成 NaN 且永远升不了级，
  // Infinity 更是让下面的 while 永不停止。坏数值当作没给
  if (!p || p.dead || !Number.isFinite(amount) || amount <= 0) return

  p.exp += amount
  while (p.exp >= expToNext(p.level)) {
    p.exp -= expToNext(p.level)
    p.level += 1
    // 属性提升不在这里写死：新等级的四条属性由 ATTRS_GROWTH 决定，
    // 生命上限跟着体质走，伤害基数出招时现算，所以这里只需要重算 maxHp。
    // **装备那份必须带上**：漏掉的话穿着布甲升一级，生命上限反而掉回没穿的数
    p.maxHp = maxHpFor(p.cls, p.level, equipBonus(p.equipped))
    p.hp = p.maxHp
    room.events.push({ type: 'levelup', playerId: p.id, level: p.level })
  }
  room.markDirty(p.id)
}

/**
 * 记一笔悬赏进度。
 *
 * 只记**击杀者**自己的：站着看别人刷不该有进度。打够了就不再往上涨——
 * 涨上去的话领赏那一刻「5/5」会变成「9/5」，读起来像还差很多。
 */
function countBounty(room: Room, killerId: string, type: MobType): void {
  const p = room.players.get(killerId)
  if (!p || p.bounty === null) return
  const def = bountyOf(p.bounty.id)
  if (!def || !bountyCountsMob(def, type)) return
  bumpBounty(room, p)
}

/**
 * 悬赏进度 +1，够数了报一句。**打怪与采集共用这一段** ——
 * 两处各写一遍的话「够数提示」迟早只在一边出现。
 */
export function bumpBounty(room: Room, p: PlayerState): void {
  if (p.bounty === null) return
  const def = bountyOf(p.bounty.id)
  if (!def) return
  // killed 可能来自绕过存档解析的坏输入：字符串 '4' 会被 `+= 1` 拼成 '41'，
  // NaN 与负数则永远达不到 need —— 两种都能让这张悬赏永远交不掉。归成
  // [0, need] 内的整数再推进；已够数的照旧早退（与 Store.parseBounty 同口径）。
  const raw = p.bounty.killed
  const killed = Number.isInteger(raw) && raw >= 0
    ? Math.min(raw, def.need)
    : 0
  if (killed >= def.need) return
  p.bounty.killed = killed + 1
  room.markDirty(p.id)
  if (p.bounty.killed === def.need) {
    room.events.push({
      type: 'notice', playerId: p.id,
      text: `${def.title} 已够 ${def.need} ${bountyUnit(def)}，回中心村的悬赏木牌交差`,
    })
  }
}

export function killMob(
  room: Room, m: MobState, killerId: string | null, rand: () => number = Math.random,
): void {
  m.dead = true
  m.hp = 0
  m.respawn = MOB_RESPAWN_S
  m.anim = 'dead'
  m.lastHitBy = killerId
  room.events.push({ type: 'death', kind: 'mob', id: m.id })

  // 精英的经验也吃乘数。取整：经验是整数，浮点会让升级门槛差一点点
  if (killerId) {
    // 坏存档/脏数据的怪可能没有配置；裸读 .exp 会抛错并中断整 tick（掉线全员）。
    // 原型键（toString 等）同样不算配置 —— 自建属性检查，与 eliteAtkOf 同式。
    const cfg = Object.prototype.hasOwnProperty.call(MOBS, m.type) ? MOBS[m.type] : null
    if (cfg) {
      const exp = cfg.exp * (m.elite ? ELITE.exp : 1)
      grantKillExp(room, killerId, Math.round(exp), m.x, m.y)
    }
    // 悬赏进度与战绩**只记击杀者**。分经验和记账是两件事：
    // 前者是「一起打的都有份」，后者是「这一只算谁头上」
    countBounty(room, killerId, m.type)
    const killer = room.players.get(killerId)
    if (killer) {
      killer.stats.kills = bumpStat(killer.stats.kills)
      // 精英同时记进两项。分开记的话「击杀」那一栏会漏掉精英，
      // 而玩家读那个数时想的是「一共打了多少只」
      if (m.elite) killer.stats.elites = bumpStat(killer.stats.elites)
      room.markDirty(killerId)
      // 精英是「往边上走」的理由，打下来是整张图的一件大事。只写在击杀者
      // 自己的战绩里，别的窗口看不出发生了什么；普通怪不报，免得刷屏
      if (m.elite) {
        // 用上面那次自有键检查的结果，别在这里再裸读一次 MOBS[m.type]：
        // 坏怪的 type 认不出时 cfg 是 null，再读 .name 会抛错中断整 tick，
        // 全场都收不到那一帧。名字认不出就报「未知」，击杀本身照常结算。
        room.noticeAll(`${killer.nickname} 击败了守关精英 ${cfg?.name ?? '未知'}`)
      }
    }
  }

  const rolled = rollDrops(m.type, rand, m.elite)
  const spots = scatterAround(room.map, m.x, m.y, rolled.length, rand)
  // 归属 = 击杀者，自动拾取只认它（见 DropState.ownerId）。
  // DoT 打死时 killerId 可能是空串（`m.lastHitBy ?? ''`），那算无主
  const ownerId = killerId ? killerId : null
  rolled.forEach((d, i) => {
    const { x, y } = spots[i]
    const id = room.nextDropId()
    room.drops.set(id, { id, itemId: d.itemId, count: d.count, x, y, ttl: DROP_TTL_S, ownerId })
    room.events.push({ type: 'drop', dropId: id, itemId: d.itemId, x, y })
  })
}

/**
 * n 件掉落物绕死亡点均分一圈。
 *
 * 原来整张掉落表都塞在 (m.x, m.y) 一个点上：地上只看得见一个 14px 的方块，
 * 剩下 5 件完全藏在它后面，名字也全落在同一个像素上。
 *
 * 均分而不是随机撒，是因为随机会自己撞在一起，等于没撒。
 * 起始角度取一次 rand，所以两次击杀的朝向不同，但对注入的 rand 是确定的。
 */
function scatterAround(
  map: MapDef, cx: number, cy: number, n: number, rand: () => number,
): { x: number; y: number }[] {
  // 只掉一件（最常见的「只掉五铢」）就留在死亡点，看不出变化
  if (n <= 1) return [{ x: cx, y: cy }]
  const a0 = rand() * Math.PI * 2
  return Array.from({ length: n }, (_, i) => {
    const a = a0 + (Math.PI * 2 * i) / n
    const x = cx + Math.cos(a) * DROP_SCATTER_R
    const y = cy + Math.sin(a) * DROP_SCATTER_R
    // 撒进墙里就退回死亡点。捡不到的东西等于没掉，宁可叠着
    return blocked(map, x, y, DROP_R) ? { x: cx, y: cy } : { x, y }
  })
}

export function hurtPlayer(room: Room, p: PlayerState, amount: number): void {
  // 与 hurtMob 同式：0 点 DoT 跳不该打断脱战回血，也不该刷一条空飘字。
  if (!Number.isFinite(amount) || amount <= 0) return
  if (p.dead) return
  // 玄盾减伤 / 易伤放大统一在这里结算。没有这类状态时乘数恒为 1、round 后逐位不变；
  // 飘字报的是扣掉的实际血量，不能继续报原始金额（否则盾吃掉的那一截会凭空消失）。
  const raw = Math.max(0, Math.round(amount * damageTakenMulOf(p.statuses)))
  p.combat = OUT_OF_COMBAT_S
  // 唤灵之盾先于血量吸收。盾吃满时玩家仍算「在战斗中」，只是不掉血、不刷飘字
  const absorbed = consumeAbsorb(p.statuses, raw)
  if (absorbed > 0) {
    room.events.push({
      type: 'notice', playerId: p.id, text: `唤灵之盾吸收了 ${absorbed} 点伤害`,
    })
  }
  const real = raw - absorbed
  if (real <= 0) return
  p.hp = Math.max(0, p.hp - real)
  room.events.push({
    type: 'damage', targetKind: 'player', targetId: p.id,
    amount: real, x: p.x, y: p.y,
  })
  if (p.hp === 0) {
    p.dead = true
    p.respawn = PLAYER_RESPAWN_S
    p.anim = 'dead'
    p.stats.deaths = bumpStat(p.stats.deaths)
    room.markDirty(p.id)
    room.events.push({ type: 'death', kind: 'player', id: p.id })
    // 旁观者从 death 事件里只读到一个 id，不知道是谁倒下了。播报带昵称，
    // 于是多窗口联机时另一扇窗也能看出「甲 被怪打死了」
    room.noticeAll(`${p.nickname} 倒下了`)
  }
}

/**
 * 锁定必中：目标还活着且在射程内就吃伤害，没有任何几何判定。
 *
 * 伤害结算用**严格射程**：sim 的开火闸虽然给服务端普攻加了 RANGE_SLACK，
 * 那是为客户端插值位置的滞后留余地（让它能出招），不代表伤害可以越过配置
 * 的射程。「超出射程不结算」是既有不变量，tests/server.skills.test.ts 钉着，
 * 容差不许渗进这里 —— 否则 5px 外的目标也会掉血。
 */

/**
 * 单体招式的伤害：基础值 + 目标身上指定状态的层数加成，命中后整条消耗。
 * 游侠 60 级追风逐电「按追魂风箭层数追加伤害（触发后该状态消失）」用。
 * 只在真的打中（射程内、目标存在）之后才调用，所以不会白消耗层数。
 */
function targetedDamage(
  p: PlayerState, spec: Extract<AttackSpec, { kind: 'targeted' }>,
  target: { statuses: StatusInstance[]; hp: number; maxHp: number },
): number {
  let base = playerDamage(p, spec.dmgType, spec.dmgMul)
  // 必暴：目标带指定状态时越过概率、按暴击倍率结算（官方110级机制）。
  // 没有 forcedCritWhen 的招式一次都不会进这里，既有伤害逐位不变。
  if (spec.forcedCritWhen && forcedCritFromStatuses(target.statuses, spec.forcedCritWhen)) {
    base = resolveCrit(base, 1, playerCritMultiplier(p), 0, true).damage
  }
  // 铃引秘箓：目标有吸收盾就整盾击破，并追加一份伤害（数额 demo 自创）。
  // 击破发生在伤害之前——否则盾会先把追加伤害也吸收掉，读起来像没生效。
  if (spec.breakShield) {
    const shield = absorbOf(target.statuses)
    if (shield > 0) {
      consumeAbsorb(target.statuses, shield)
      base += spec.breakShield.bonus
    }
  }
  // 星火长羽：按目标当前生命比例决定是否追加伤害。坏读数一律不加成
  if (spec.lowHpBonus) {
    const { threshold, bonus } = spec.lowHpBonus
    if (Number.isFinite(target.hp) && Number.isFinite(target.maxHp)
      && target.maxHp > 0 && target.hp >= 0 && target.hp / target.maxHp <= threshold) {
      base += bonus
    }
  }
  // 灵飞尊威：反向条件，目标生命比例高于阈值才加成；坏读数同样不加成
  if (spec.highHpBonus) {
    const { threshold, bonus } = spec.highHpBonus
    if (Number.isFinite(target.hp) && Number.isFinite(target.maxHp)
      && target.maxHp > 0 && target.hp >= 0 && target.hp / target.maxHp >= threshold) {
      base += bonus
    }
  }
  const cs = spec.consumeStacks
  if (!cs || !Object.prototype.hasOwnProperty.call(STATUSES, cs.id)) return base
  const inst = target.statuses.find((s) => s.id === cs.id)
  if (!inst) return base
  const cap = STATUSES[cs.id].maxStacks ?? 1
  const raw = Number.isFinite(inst.stacks) ? Math.floor(inst.stacks) : 1
  const stacks = Math.min(Math.max(1, raw), cap)
  target.statuses = target.statuses.filter((s) => s !== inst)
  return base + Math.round(stacks * cs.dmgPerStack)
}

/**
 * 按实际扣血吸血（游侠 45 级风驰箭走）。目标身上指定状态的层数越高，
 * 吸血比例越高；层数不消耗。盾吸收与溢出伤害不算吸血来源。
 */
function applyLifesteal(
  room: Room, p: PlayerState, dealt: number,
  target: { statuses: StatusInstance[] }, spec: Extract<AttackSpec, { kind: 'targeted' }>,
): void {
  const ls = spec.lifesteal
  if (!ls || dealt <= 0 || p.dead) return
  let stacks = 0
  if (Object.prototype.hasOwnProperty.call(STATUSES, ls.id)) {
    const st = target.statuses.find((s) => s.id === ls.id)
    const raw = st && Number.isFinite(st.stacks) ? Math.floor(st.stacks) : 0
    stacks = Math.min(Math.max(0, raw), STATUSES[ls.id].maxStacks ?? 1)
  }
  const ratio = ls.base + stacks * ls.perStack
  if (!Number.isFinite(ratio) || ratio <= 0) return
  const heal = Math.round(dealt * ratio)
  if (heal <= 0 || p.hp >= p.maxHp) return
  const before = p.hp
  p.hp = Math.min(p.maxHp, p.hp + heal)
  if (p.hp > before) {
    room.events.push({
      type: 'heal', targetId: p.id, amount: p.hp - before, x: p.x, y: p.y,
    })
  }
}
function applyTargeted(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'targeted' }>,
): void {
  if (!p.targetId) return
  // 锁定的可能是切磋对手。**只认对手本人**——锁定别的玩家什么都不该发生
  const foe = duelFoe(room, p)
  if (foe && p.targetId === foe.id) {
    if (!inRange(p.x, p.y, PLAYER_R, foe.x, foe.y, PLAYER_R, spec.range)) return
    applyAll(foe, spec.applies)
    const dealt0 = foe.hp
    hurtDuel(room, foe, targetedDamage(p, spec, foe))
    applyLifesteal(room, p, dealt0 - foe.hp, foe, spec)
    return
  }
  const m = room.mobs.get(p.targetId)
  if (!m || m.dead) return
  if (!inRange(p.x, p.y, PLAYER_R, m.x, m.y, MOB_R, spec.range)) return
  applyAll(m, spec.applies)
  const dealt = hurtMob(room, m, targetedDamage(p, spec, m), p.id)
  applyLifesteal(room, p, dealt, m, spec)
}

function applySelfAoe(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'self_aoe' }>,
): void {
  const dmg = playerDamage(p, spec.dmgType, spec.dmgMul)
  for (const m of room.mobs.values()) {
    if (m.dead) continue
    if (!circlesOverlap(p.x, p.y, spec.radius, m.x, m.y, MOB_R)) continue
    // 沿「施法者 → 怪」方向推。圆心重合时随便挑正右，避免除零
    const dx = m.x - p.x
    const dy = m.y - p.y
    const d = Math.hypot(dx, dy)
    const ux = d > 0.001 ? dx / d : 1
    const uy = d > 0.001 ? dy / d : 0
    m.vx = ux * spec.knockback
    m.vy = uy * spec.knockback
    // 给一小段硬直，否则下一个子步 stepMob 的 AI 就把速度覆盖掉，击退等于没做。
    // 用 hitstop 而不是状态：这是物理表现，不该在怪头上闪一个「昏」字图标
    m.hitstop = Math.max(m.hitstop, KNOCKBACK_STUN_S)
    hurtMob(room, m, dmg, p.id)
  }
  // 切磋对手也吃这一下。**不给击退**：玩家没有 hitstop，
  // 位移由 advance 从 path 推出来，硬改 vx/vy 下一子步就被覆盖掉
  const foe = duelFoe(room, p)
  if (foe && circlesOverlap(p.x, p.y, spec.radius, foe.x, foe.y, PLAYER_R)) {
    hurtDuel(room, foe, dmg)
  }
}

function spawnProjectile(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'projectile' }>,
): void {
  if (!p.targetId) return
  // 锁定的可能是切磋对手。**只认对手本人**——锁定别的玩家什么都不该发生。
  // 游侠/阴阳士/仙术士/唤灵的普攻都是弹丸，这里只查 room.mobs 的话，
  // 那几个职业在切磋里出招动画与 CD 照走，弹丸却永远不出膛
  const m = room.mobs.get(p.targetId)
  const foe = duelFoe(room, p)
  const target = m && !m.dead ? m : foe && p.targetId === foe.id ? foe : null
  if (!target) return
  const dx = target.x - p.x
  const dy = target.y - p.y
  const d = Math.hypot(dx, dy) || 1
  const pr: ProjectileState = {
    id: room.nextProjId(),
    kind: spec.proj,
    ownerId: p.id,
    // 打怪时 stepProjectiles 靠它追踪；打对手时 mobs 里查不到，弹丸走直线
    targetId: target.id,
    // 从身体边缘出膛，别从圆心冒出来
    x: p.x + (dx / d) * (PLAYER_R + 6),
    y: p.y + (dy / d) * (PLAYER_R + 6),
    vx: (dx / d) * spec.speed,
    vy: (dy / d) * spec.speed,
    radius: spec.radius,
    damage: playerDamage(p, spec.dmgType, spec.dmgMul),
    // 命中时挂什么，出膛时就定下来带走
    applies: spec.applies ? spec.applies.map((a) => ({ ...a })) : [],
    traveled: 0,
    maxRange: spec.maxRange,
  }
  room.projectiles.set(pr.id, pr)
}

/**
 * 把客户端给的落点夹回射程内、再钳进地图。
 *
 * **tx/ty 是不受信任的输入**——不夹的话改客户端就能全图落雷。
 * 没给落点时按当前朝向取射程边缘（有些原型允许不带落点）。
 *
 * 抽成一个函数是因为出现了第三个调用点（ground_aoe / arrow_field / trap_field），
 * 前两个原来各自抄了一份一模一样的逻辑。
 */
function clampToRange(
  room: Room, p: PlayerState, range: number, tx?: number, ty?: number,
): { x: number; y: number } {
  // 规则本体搬到 shared/aim.ts 了：客户端画特效时要用**逐字相同**的那一份，
  // 否则画出来的圈和判定框对不上 —— 而「画的就是判定框」正是这套特效的验收方式
  return aimAt(room.map, p.x, p.y, p.facing, range, tx, ty)
}

function applyGroundAoe(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'ground_aoe' }>,
  tx?: number, ty?: number,
): void {
  const { x: lx, y: ly } = clampToRange(room, p, spec.range, tx, ty)

  const dmg = playerDamage(p, spec.dmgType, spec.dmgMul)
  const foe = duelFoe(room, p)
  if (foe && circlesOverlap(lx, ly, spec.radius, foe.x, foe.y, PLAYER_R)) {
    hurtDuel(room, foe, dmg)
  }
  for (const m of room.mobs.values()) {
    if (m.dead) continue
    if (!circlesOverlap(lx, ly, spec.radius, m.x, m.y, MOB_R)) continue
    hurtMob(room, m, dmg, p.id)
  }
}

export function applyAllyArea(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'ally_area' }>,
): void {
  for (const other of room.players.values()) {
    // 治疗遵守完整的切磋隔离，不只是排除对手本人
    if (!canReceiveSupport(room, p, other)) continue
    if (!circlesOverlap(p.x, p.y, spec.radius, other.x, other.y, PLAYER_R)) continue
    const before = other.hp
    // 重伤削减的是「受到的」治疗，所以乘数取自目标身上而不是施法者
    const heal = Math.round(spec.heal * healTakenMulOf(other.statuses))
    other.hp = Math.min(other.maxHp, other.hp + heal)
    // 满血的人别推 amount=0 的飘字——与 applyAllyHeal、状态跳同一条规矩
    if (other.hp === before) continue
    room.events.push({
      type: 'heal', targetId: other.id,
      amount: other.hp - before, x: other.x, y: other.y,
    })
  }
}

/**
 * 前方线形群攻（唤灵 灵脉结络）。方向来自点击的 tx/ty，没给就用当前朝向。
 * **方向由服务端自己归一化，长度只认 spec.range**——tx/ty 是不受信任的输入，
 * 只用来取方向，拿不到额外射程。
 */
function applyLineAoe(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'line_aoe' }>,
  tx?: number, ty?: number,
): void {
  let facing = p.facing
  if (tx !== undefined && ty !== undefined) {
    const dx = tx - p.x
    const dy = ty - p.y
    if (Math.hypot(dx, dy) > 0.001) facing = Math.atan2(dy, dx)
  }
  const base = playerDamage(p, spec.dmgType, spec.dmgMul)
  // 按盾加伤要按**每个目标各自的盾量**算，不能在循环外算一个公用伤害
  const dmgFor = (target: { statuses: StatusInstance[] }): number => {
    if (!spec.shieldBonus) return base
    const shield = absorbOf(target.statuses)
    return shield > 0 ? base + Math.round(shield * spec.shieldBonus.perShield) : base
  }
  const foe = duelFoe(room, p)
  if (foe && inLine(p.x, p.y, facing, spec.range, spec.width, foe.x, foe.y, PLAYER_R)) {
    applyAll(foe, spec.applies)
    hurtDuel(room, foe, dmgFor(foe))
  }
  for (const m of room.mobs.values()) {
    if (m.dead) continue
    if (!inLine(p.x, p.y, facing, spec.range, spec.width, m.x, m.y, MOB_R)) continue
    applyAll(m, spec.applies)
    hurtMob(room, m, dmgFor(m), p.id)
  }
}

/**
 * 己方单体 buff（仙术士 真元入体）。挑**射程内离自己最近的一个**己方目标
 * （含自己），给它挂上 spec.applies 里的状态。官方原文是「己方单体」，所以只挑一个。
 *
 * 重复施放是刷新而不是叠加——applyStatus 本身就是刷新语义，
 * 官方文本也是「令目标处于再生状态」，是个状态不是层数。
 */
function applyAllyBuff(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'ally_buff' }>,
): void {
  // range = 0 是「只给自己」的约定（游侠 箭神护体）。
  // 不能靠「距离 0 最近」来挑：另一个玩家正好站在同一格时会按 Map 迭代顺序抢走 buff。
  if (spec.range === 0) {
    applyAll(p, spec.applies)
    return
  }
  let target: PlayerState | null = null
  let best = Infinity
  for (const other of room.players.values()) {
    if (!canReceiveSupport(room, p, other)) continue
    const d = Math.hypot(other.x - p.x, other.y - p.y)
    if (d > spec.range || d >= best) continue
    best = d
    target = other
  }
  if (!target) return
  applyAll(target, spec.applies)
}

/**
 * 结算玩家身上的一条状态跳。**伤害与治疗一律由服务端算**——
 * 客户端也会在重放时产生同名的 SimAction，但它一律丢弃（HP 只走快照）。
 *
 * 这个函数取代了原来的 room.regens 侧表 + stepRegens。那张侧表的注释说得对
 * （hp 完全权威、客户端不预测治疗，所以不必进协议），但代价是客户端
 * **完全看不到「再生」这个状态**，只能看到血在跳着涨。现在状态标记进协议、
 * 回血仍由服务端算，两者兼得。
 */
export function applyPlayerStatusTick(room: Room, p: PlayerState, t: StatusTick): void {
  if (p.dead) return
  if (t.effect === 'dot') {
    // 切磋里直接伤害打不死人（DUEL_MIN_HP 夹血），DoT 走同一条夹血路。
    // 走 hurtPlayer 的话一跳中毒就能把人打到 0 血死亡，绕过认输还血。
    if (room.duelOf(p.id)) hurtDuel(room, p, t.amount)
    else hurtPlayer(room, p, t.amount)
    return
  }
  const before = p.hp
  const heal = Math.round(t.amount * healTakenMulOf(p.statuses))
  p.hp = Math.min(p.maxHp, p.hp + heal)
  if (p.hp > before) {
    room.events.push({
      type: 'heal', targetId: p.id,
      amount: p.hp - before, x: p.x, y: p.y,
    })
  }
}

/**
 * 结算怪身上的一条状态跳。
 * 击杀归属给最后打它的人——DoT 的击杀也该算在下毒的人头上，
 * 而 lastHitBy 正好就是施加这个 DoT 的那次命中留下的。
 */
export function applyMobStatusTick(room: Room, m: MobState, t: StatusTick): void {
  if (m.dead) return
  // 本轮没有给怪上再生的招式，但按 effect 分派而不是假定只有 dot：
  // 状态系统是通用的，再生跳在怪身上也要回血（原来只写 dot，再生被静默丢掉）
  if (t.effect === 'dot') {
    hurtMob(room, m, t.amount, m.lastHitBy ?? '')
    return
  }
  const before = m.hp
  const heal = Math.round(t.amount * healTakenMulOf(m.statuses))
  m.hp = Math.min(m.maxHp, m.hp + heal)
  if (m.hp > before) {
    room.events.push({ type: 'heal', targetId: m.id, amount: m.hp - before, x: m.x, y: m.y })
  }
}

/**
 * 放一座阵法（游侠 箭阵）。官方明文「召唤其他阵法会让该阵法消失」，
 * 所以先把这个玩家已有的阵法清掉——一人同时只有一座。
 * 落点与 ground_aoe 一样必须由服务端夹回射程内，tx/ty 是不受信任的输入。
 */
export function placeArrowField(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'arrow_field' }>,
  tx?: number, ty?: number,
): void {
  tellReplacedField(room, p.id, clearOwnFields(room, p.id))
  const { x, y } = clampToRange(room, p, spec.range, tx, ty)
  const id = room.nextFieldId()
  room.fields.set(id, {
    id,
    ownerId: p.id,
    kind: 'arrow',
    x,
    y,
    radius: spec.radius,
    damage: playerDamage(p, spec.dmgType, spec.dmgMul),
    // 放下就先射一箭，不然玩家要等一个 interval 才看到反应
    cd: 0,
    cdMax: spec.interval,
    ttl: spec.duration,
    applies: [],
  })
}

/**
 * 清掉这个玩家已有的阵法。官方明文「召唤其他阵法会让该阵法消失」，
 * 所以一人同时只有一座，**两种阵法共享这条规则**。返回被清掉的数量，
 * 供调用方决定要不要给一句提示。
 */
function clearOwnFields(room: Room, ownerId: string): number {
  let n = 0
  for (const [id, f] of room.fields) {
    if (f.ownerId === ownerId) {
      room.fields.delete(id)
      n++
    }
  }
  return n
}

/**
 * 顶掉旧阵法时给施法者一句提示。互斥规则原本是静默的：玩家连按两次放阵，
 * 画面上只看到新阵出现，完全不知道旧阵已经没了——而「阵法互斥」是官方明文，
 * 该让玩家读得到。没顶掉（第一次放、旧阵已到期）就不刷空提示。
 */
function tellReplacedField(room: Room, playerId: string, cleared: number): void {
  if (cleared > 0) {
    room.events.push({
      type: 'notice', playerId, text: '旧阵法已消失，新阵法已放置',
    })
  }
}

/**
 * 放一座陷阱阵法（游侠 旋箭阵）。官方原文「放置在地上，敌人触碰后眩晕，
 * 同时阵法立刻消失」。**不带伤害**——官方只写了眩晕。
 */
export function placeTrapField(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'trap_field' }>,
  tx?: number, ty?: number,
): void {
  tellReplacedField(room, p.id, clearOwnFields(room, p.id))
  const { x, y } = clampToRange(room, p, spec.range, tx, ty)
  const id = room.nextFieldId()
  room.fields.set(id, {
    id,
    ownerId: p.id,
    kind: 'trap',
    x,
    y,
    radius: spec.radius,
    damage: 0,
    cd: 0,
    cdMax: 0,
    ttl: spec.duration,
    applies: spec.applies.map((a) => ({ ...a })),
  })
}

/**
 * 放一座减伤阵法（游侠 御箭阵）。官方「降低附近队友受伤」，
 * 所以复用以己方为对象的 stepFields guard 分支，不自动攻击、触碰也不消耗。
 */
export function placeGuardField(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'guard_field' }>,
  tx?: number, ty?: number,
): void {
  tellReplacedField(room, p.id, clearOwnFields(room, p.id))
  const { x, y } = clampToRange(room, p, spec.range, tx, ty)
  const id = room.nextFieldId()
  room.fields.set(id, {
    id,
    ownerId: p.id,
    kind: 'guard',
    x,
    y,
    radius: spec.radius,
    damage: 0,
    cd: 0,
    cdMax: 0,
    ttl: spec.duration,
    applies: spec.applies.map((a) => ({ ...a })),
  })
}

/**
 * 放一座燃烧场（游侠 炙火长箭）。落地那一瞬先打一次直伤，
 * 之后每 tick 给场内敌人续上 DoT 与缚足，直到阵法到期。
 */
export function placeRainField(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'rain_field' }>,
  tx?: number, ty?: number,
): void {
  tellReplacedField(room, p.id, clearOwnFields(room, p.id))
  const { x, y } = clampToRange(room, p, spec.range, tx, ty)
  const id = room.nextFieldId()
  room.fields.set(id, {
    id, ownerId: p.id, kind: 'rain', x, y, radius: spec.radius,
    damage: playerDamage(p, spec.dmgType, spec.dmgMul),
    cd: 0, cdMax: spec.interval, ttl: spec.duration,
    applies: spec.applies.map((a) => ({ ...a })),
  })
}

export function placeBurnField(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'burn_field' }>,
  tx?: number, ty?: number,
): void {
  tellReplacedField(room, p.id, clearOwnFields(room, p.id))
  const { x, y } = clampToRange(room, p, spec.range, tx, ty)
  const damage = playerDamage(p, spec.dmgType, spec.dmgMul)
  const foe = duelFoe(room, p)
  if (foe && !foe.dead && circlesOverlap(x, y, spec.radius, foe.x, foe.y, PLAYER_R)) {
    applyAll(foe, spec.applies)
    hurtDuel(room, foe, damage)
  }
  for (const m of room.mobs.values()) {
    if (m.dead || !circlesOverlap(x, y, spec.radius, m.x, m.y, MOB_R)) continue
    applyAll(m, spec.applies)
    hurtMob(room, m, damage, p.id)
  }
  const id = room.nextFieldId()
  room.fields.set(id, {
    id, ownerId: p.id, kind: 'burn', x, y, radius: spec.radius,
    damage, cd: 0, cdMax: 0, ttl: spec.duration,
    applies: spec.applies.map((a) => ({ ...a })),
  })
}

/**
 * 己方单体瞬回（仙术士 回春术 / 续命诀）。挑射程内离自己最近的一个己方目标
 * （含自己）——与 applyAllyBuff 同一套挑法，官方原文是「己方单体」。
 */
export function applyAllyHeal(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'ally_heal' }>,
): void {
  // 与范围治疗/增益/驱散共用同一套切磋隔离判据
  const cands = [...room.players.values()].filter((o) => canReceiveSupport(room, p, o))
  const targetId = pickHealTarget(cands, p.x, p.y, spec.range)
  if (!targetId) return
  const target = room.players.get(targetId)
  if (!target) return
  const before = target.hp
  const heal = Math.round(spec.heal * healTakenMulOf(target.statuses))
  target.hp = Math.min(target.maxHp, target.hp + heal)
  if (target.hp > before) {
    room.events.push({
      type: 'heal', targetId: target.id,
      amount: target.hp - before, x: target.x, y: target.y,
    })
  }
}

/**
 * 己方多人持续增益（仙术士 玄冰护盾）。官方「令己方多人处于玄盾状态，
 * 受伤 −10%」，所以按半径覆盖所有存活己方，不是挑最近的一个。
 *
 * 切磋对手是敌人不是己方：给他减伤等于白送对手一层护体（与 applyDispel 同判据）。
 * 施法者自己站在圆心，必然被覆盖。
 */
function applyAllyAreaBuff(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'ally_area_buff' }>,
): void {
  for (const other of room.players.values()) {
    if (!canReceiveSupport(room, p, other)) continue
    if (!circlesOverlap(p.x, p.y, spec.radius, other.x, other.y, PLAYER_R)) continue
    applyAll(other, spec.applies)
  }
}

/**
 * 清除范围内己方的不利状态（仙术士 太极清灵术）。官方原文
 * 「为本屏范围内己方清除不利异常状态」。
 *
 * 「不利」查的是 `STATUSES[id].harmful` —— **那个字段是第 1 轮专门为这一招埋的**。
 */
export function applyDispel(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'dispel' }>,
): void {
  let cleared = 0
  for (const other of room.players.values()) {
    if (!canReceiveSupport(room, p, other)) continue
    if (Math.hypot(other.x - p.x, other.y - p.y) > spec.radius) continue
    other.statuses = other.statuses.filter((s) => {
      // 运行时 id 不受类型约束（旧存档/混版本快照）：未知 id 不清，
      // 只清目录里明确标 harmful 的 —— 守卫与 tickStatuses 同式。
      if (!s || typeof s.id !== 'string'
        || !Object.prototype.hasOwnProperty.call(STATUSES, s.id)) return true
      const harmful = STATUSES[s.id].harmful
      if (harmful) cleared++
      return !harmful
    })
  }
  // 20 秒 CD 的一招，清没清干净玩家原来完全看不出来（血条上少个图标没人会注意）。
  // 报一句实际清掉的数量，一个都没清时不刷空提示
  if (cleared > 0) {
    room.events.push({
      type: 'notice', playerId: p.id, text: `太极清灵术清除了 ${cleared} 个不利状态`,
    })
  }
}

/**
 * 每 tick 推进全部阵法：倒计时、按 interval 自动攻击范围内的怪、到期删除。
 * 一次只打**一只**（离阵心最近的那只）——官方写的是「可自动攻击附近敌人」，
 * 是个自动炮台而不是持续群伤，做成群伤会强得离谱。
 */
export function stepFields(room: Room): void {
  // 大多数 tick 场上没有阵法，连数组都不用建——与空房跳过快照同一条思路。
  if (room.fields.size === 0) return
  for (const [id, f] of [...room.fields]) {
    f.ttl -= TICK_DT
    if (f.ttl <= 0) {
      room.fields.delete(id)
      continue
    }
    // 阵法属于施法者：切磋里对手是合法的敌方目标，不认它的话游侠的
    // 箭阵 / 旋箭阵在切磋中整个原型都变成空按钮
    const owner = room.players.get(f.ownerId)
    const foe = owner ? duelFoe(room, owner) : null
    if (f.kind === 'guard') {
      // 御箭阵：每 tick 给阵内己方续上减伤（applies 存在 FieldState 里，
      // 不新增协议字段）。切磋隔离与友方支援同判据：对手是敌人不是队友。
      if (owner) {
        for (const other of room.players.values()) {
          if (!canReceiveSupport(room, owner, other)) continue
          if (!circlesOverlap(f.x, f.y, f.radius, other.x, other.y, PLAYER_R)) continue
          applyAll(other, f.applies)
        }
      }
      continue
    }
    if (f.kind === 'burn') {
      // 施法者离场后残留的阵法不该继续伤害场上的人（与 guard 分支同判据）
      if (!owner) continue
      // 燃烧阵每 tick 给场内敌人续状态（DoT/缚足），不自动打直伤，触碰也不消耗。
      // 切磋对手是敌人不是队友，不认的话这一招在切磋里只剩落地一击。
      if (foe && !foe.dead
        && circlesOverlap(f.x, f.y, f.radius, foe.x, foe.y, PLAYER_R)) {
        applyAll(foe, f.applies)
      }
      for (const m of room.mobs.values()) {
        if (m.dead || !circlesOverlap(f.x, f.y, f.radius, m.x, m.y, MOB_R)) continue
        applyAll(m, f.applies)
      }
      continue
    }
    if (f.kind === 'rain') {
      if (!owner) continue
      f.cd = f.cd > TICK_DT ? f.cd - TICK_DT : 0
      if (f.cd > 0) continue
      f.cd = f.cdMax
      if (foe && !foe.dead
        && circlesOverlap(f.x, f.y, f.radius, foe.x, foe.y, PLAYER_R)) {
        applyAll(foe, f.applies)
        hurtDuel(room, foe, f.damage)
      }
      for (const m of room.mobs.values()) {
        if (m.dead || !circlesOverlap(f.x, f.y, f.radius, m.x, m.y, MOB_R)) continue
        applyAll(m, f.applies)
        hurtMob(room, m, f.damage, f.ownerId)
      }
      continue
    }
    if (f.kind === 'trap') {
      // 触碰即挂状态、阵法立刻消失（官方明文）。切磋对手也算「敌人」
      if (foe && !foe.dead
        && circlesOverlap(f.x, f.y, f.radius, foe.x, foe.y, PLAYER_R)) {
        applyAll(foe, f.applies)
        room.fields.delete(id)
        continue
      }
      // 一次只吃一个踩上来的
      for (const m of room.mobs.values()) {
        if (m.dead) continue
        if (!circlesOverlap(f.x, f.y, f.radius, m.x, m.y, MOB_R)) continue
        applyAll(m, f.applies)
        room.fields.delete(id)
        break
      }
      continue
    }

    f.cd = f.cd > TICK_DT ? f.cd - TICK_DT : 0
    if (f.cd > 0) continue

    // 切磋对手先判（与 stepProjectiles 同式）：自动炮台一 tick 只射一个
    if (foe && !foe.dead
      && circlesOverlap(f.x, f.y, f.radius, foe.x, foe.y, PLAYER_R)) {
      f.cd = f.cdMax
      hurtDuel(room, foe, f.damage)
      continue
    }
    let target: MobState | null = null
    let best = Infinity
    for (const m of room.mobs.values()) {
      if (m.dead) continue
      // 先按圆形范围剔除，再给真正够得着的候选算距离：
      // 远处几十只怪每 tick 都开方是纯浪费，选中谁的结果完全不变
      if (!circlesOverlap(f.x, f.y, f.radius, m.x, m.y, MOB_R)) continue
      const d = Math.hypot(m.x - f.x, m.y - f.y)
      if (d >= best) continue
      best = d
      target = m
    }
    if (!target) continue

    f.cd = f.cdMax
    hurtMob(room, target, f.damage, f.ownerId)
  }
}

/** 结算玩家的一次出招，覆盖全部 8 种判定原型。tx/ty 给需要落点的三个原型用 */
export function resolvePlayerAction(
  room: Room, p: PlayerState, slot: number,
  tx?: number, ty?: number,
): void {
  if (p.dead) return
  // 普攻传 slot = -1（它不在技能栏里）。
  // 「这一槽学了没有」在这里再查一次：stepPlayer 那边查过，但 castDone 是
  // 隔了几个子步之后才结算的，中间可能升级、也可能死过一次
  const move = slot < 0 ? CLASSES[p.cls].attack : moveOf(p.cls, slot)
  if (!move) return
  if (slot >= 0 && move.level > p.level) return
  const spec: AttackSpec = move.spec

  switch (spec.kind) {
    case 'targeted': applyTargeted(room, p, spec); break
    case 'self_aoe': applySelfAoe(room, p, spec); break
    case 'projectile': spawnProjectile(room, p, spec); break
    case 'ground_aoe': applyGroundAoe(room, p, spec, tx, ty); break
    case 'ally_area': applyAllyArea(room, p, spec); break
    case 'line_aoe': applyLineAoe(room, p, spec, tx, ty); break
    case 'arrow_field': placeArrowField(room, p, spec, tx, ty); break
    case 'ally_heal': applyAllyHeal(room, p, spec); break
    case 'dispel': applyDispel(room, p, spec); break
    case 'trap_field': placeTrapField(room, p, spec, tx, ty); break
    case 'guard_field': placeGuardField(room, p, spec, tx, ty); break
    case 'burn_field': placeBurnField(room, p, spec, tx, ty); break
    case 'rain_field': placeRainField(room, p, spec, tx, ty); break
    case 'ally_buff': applyAllyBuff(room, p, spec); break
    case 'ally_area_buff': applyAllyAreaBuff(room, p, spec); break
  }
}

/** 每 tick 推进全部弹丸并结算命中 */
export function stepProjectiles(room: Room): void {
  // 绝大多数 tick 场上没有弹丸，连数组都不用建——与空房跳过快照同一条思路。
  if (room.projectiles.size === 0) return
  for (const pr of [...room.projectiles.values()]) {
    let alive = true
    for (let i = 0; i < SUBSTEPS_PER_TICK && alive; i++) {
      const t = pr.targetId ? room.mobs.get(pr.targetId) : undefined
      const owner = room.players.get(pr.ownerId)
      const foe = owner ? duelFoe(room, owner) : null
      // 打怪时追怪。打切磋对手时 mobs 里查不到，要改追对手本人——
      // 否则弹丸只会沿着出膛方向直线飞，对手横走两步就躲开了。
      // 只在双方还在同一场切磋里时才追：切磋结束或换人后不再拐弯
      const targetPos = t && !t.dead
        ? { x: t.x, y: t.y }
        : foe && pr.targetId === foe.id
          ? { x: foe.x, y: foe.y }
          : null
      alive = stepProjectile(pr, SIM_DT, room.map, targetPos)
      if (!alive) break
      // 弹丸也能打到切磋对手。**先判它**：不判的话游侠与仙术士的普攻
      // （都是弹丸）在切磋里完全无效，那两个职业就没法切磋
      if (foe && projectileCanHit(pr, foe.id)
        && circlesOverlap(pr.x, pr.y, pr.radius, foe.x, foe.y, PLAYER_R)) {
        applyAll(foe, pr.applies)
        hurtDuel(room, foe, pr.damage)
        alive = false
        break
      }
      // 锁定弹只可能命中出膛时那一个怪，而它上面已经用 get 取到了：
      // 直接查这一个，不必每子步把整张怪表过一遍（40 怪 × 3 子步 × 每 tick）。
      const candidates: Iterable<MobState> = pr.targetId
        ? (t && !t.dead ? [t] : [])
        : room.mobs.values()
      for (const m of candidates) {
        if (m.dead) continue
        if (!projectileCanHit(pr, m.id)) continue
        if (!circlesOverlap(pr.x, pr.y, pr.radius, m.x, m.y, MOB_R)) continue
        applyAll(m, pr.applies)
        hurtMob(room, m, pr.damage, pr.ownerId)
        alive = false
        break
      }
    }
    if (!alive) room.projectiles.delete(pr.id)
  }
}

/**
 * 每 tick 推进全部切磋：倒计时、清掉一方已经死了的场次。
 *
 * 超时自动收场是必须的：不收的话，一方挂着不打，另一方永远走不掉——
 * 而切磋期间双方是能互相打的，等于被单方面扣住。
 */
export function tickDuels(room: Room): void {
  // 每 tick 都跑，而绝大多数房间没有切磋：空表时展开 duels 纯属浪费。
  if (room.duels.size === 0) return
  for (const [id, d] of [...room.duels]) {
    // endDuel 会把双方都删掉，配对里的另一半在这一轮已经不在表里了
    if (!room.duels.has(id)) continue
    const me = room.players.get(id)
    const foe = room.players.get(d.foeId)
    if (!me || !foe || me.dead || foe.dead) {
      for (const x of room.endDuel(id)) {
        room.events.push({ type: 'notice', playerId: x, text: '切磋结束' })
      }
      continue
    }
    d.remain -= TICK_DT
    if (d.remain > 0) continue
    for (const x of room.endDuel(id)) {
      room.events.push({ type: 'notice', playerId: x, text: '切磋时间到，结束' })
    }
    room.noticeAll('一场切磋时间到，自动收场')
  }
}

/**
 * 每 tick 的脱战回血。玩家与怪走同一套规则（见 shared/regen.ts）。
 *
 * **零头要攒**：每 tick 只有 0.05 秒，一个 120 血的剑侍每 tick 回 0.24 点，
 * 直接取整会一直是 0，血条永远不动。攒到 1 点再落账。
 */
export function regenAll(room: Room): void {
  /** 计时推进 + 到点了没有。玩家与怪走同一条 */
  const due = (e: { combat: number; regenAcc: number }): boolean => {
    e.combat = e.combat > TICK_DT ? e.combat - TICK_DT : 0
    if (e.combat > 0) {
      // 战斗中把计时清零：刚脱战就跳一次会让「打断回血」变成没有代价
      e.regenAcc = 0
      return false
    }
    e.regenAcc += TICK_DT
    if (e.regenAcc < REGEN_INTERVAL_S) return false
    e.regenAcc -= REGEN_INTERVAL_S
    return true
  }

  for (const p of room.players.values()) {
    if (p.dead) {
      p.combat = 0
      p.regenAcc = 0
      continue
    }
    if (!due(p) || p.hp >= p.maxHp) continue
    const before = p.hp
    const heal = Math.round(regenTickAmount(p.maxHp) * healTakenMulOf(p.statuses))
    p.hp = Math.min(p.maxHp, p.hp + heal)
    // 走已有的 heal 事件，客户端那侧的绿色飘字一行都不用改
    room.events.push({
      type: 'heal', targetId: p.id, amount: p.hp - before, x: p.x, y: p.y,
    })
  }

  for (const m of room.mobs.values()) {
    if (m.dead) {
      m.combat = 0
      m.regenAcc = 0
      continue
    }
    if (!due(m) || m.hp >= m.maxHp) continue
    const heal = Math.round(regenTickAmount(m.maxHp) * healTakenMulOf(m.statuses))
    m.hp = Math.min(m.maxHp, m.hp + heal)
  }
}

export function resolveMobAttack(room: Room, m: MobState): void {
  if (m.dead) return
  const cfg = MOBS[m.type]
  // 坏存档/脏数据的怪没有配置：跳过，不能让整 tick 中断
  if (!cfg) return
  // 伤害不能直接读 cfg.atk：精英吃乘数，而乘数只有 MobState 上那个标记知道
  const atk = eliteAtkOf(m.type, m.elite)
  for (const p of room.players.values()) {
    if (p.dead) continue
    if (!inRange(m.x, m.y, MOB_R, p.x, p.y, PLAYER_R, cfg.attackRange)) continue
    applyAll(p, cfg.applies)
    hurtPlayer(room, p, atk)
  }
}

/**
 * 守关精英的范围重击落地。
 *
 * 与 resolveMobAttack 的三处不同，每一处都是「它为什么值得单独存在」：
 *   1. 打的是**以自己为心的圆**（SLAM_RADIUS），不是普通攻击那个够不够得着
 *   2. 伤害吃 SLAM_MUL
 *   3. **不挂 cfg.applies**。竹叶青咬中上毒是「咬」这个动作的性质，
 *      砸地不是咬 —— 而且重击本身已经够疼了
 *
 * 起手期间玩家该有机会走出圈去，所以判定发生在**这一刻**（起手走完），
 * 用的是玩家此刻的位置。
 */
export function resolveMobSlam(room: Room, m: MobState): void {
  if (m.dead) return
  const atk = Math.round(eliteAtkOf(m.type, m.elite) * SLAM_MUL)
  for (const p of room.players.values()) {
    if (p.dead) continue
    if (!circlesOverlap(m.x, m.y, SLAM_RADIUS, p.x, p.y, PLAYER_R)) continue
    hurtPlayer(room, p, atk)
  }
  // 让客户端知道砸下来了。位置发怪的圆心 —— 冲击波是以它为心扩的
  room.events.push({ type: 'slam', mobId: m.id, x: m.x, y: m.y, radius: SLAM_RADIUS })
}
