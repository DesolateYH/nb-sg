import {
  CELL, KNOCKBACK_FRICTION, MOB_ATTACK_ANIM_S, MOB_R, PATROL_OMEGA, PATROL_RADIUS,
  PLAYER_R, WAYPOINT_EPS,
} from './constants'
import { moveOf } from './classes'
import { clampToWalkable, pathTo, type MapDef } from './map'
import { inRange, lockRangeOf } from './combat'
import { MOBS, SLAM_EVERY, SLAM_WINDUP_S } from './mobs'
import {
  actionBlockedOf, cloneStatuses, moveMulOf, tickStatuses, type StatusId,
} from './status'
import type {
  Command, MobState, PlayerState, ProjectileState, SimAction, Waypoint,
} from './types'
import type { PlacedBuilding } from './homestead/types'

/** 秒计定时器递减，不会变负 */
function tickDown(v: number, dt: number): number {
  return v > dt ? v - dt : 0
}

/** dt 一律归一：非有限或非正 dt 视为 0（空步）。否则 0 会除出 NaN 速度、NaN 会秒清冷却与复活。 */
function sanitizeDt(dt: number): number {
  return Number.isFinite(dt) && dt > 0 ? dt : 0
}

/**
 * stepPlayer 的一次调用需要的全部外部信息。
 * 打包成对象而不是 10 个位置参数——横版时代 8 个已经难读了。
 */
export interface StepCtx {
  dt: number
  map: MapDef
  speed: number
  attackCd: number
  // skillCd 与 castTime 两个字段删掉了：现在按槽位从 CLASSES 现算
  // （moveOf(cls, slot).cd / .castTime），留在这里就是第二份出处
  attackRange: number
  /**
   * p.targetId 对应的怪的位置。服务端给权威值，客户端给插值后的值。
   * 与 stepMob 收 target 是同一个套路。两端差一个 INTERP_DELAY_MS 的怪位移，
   * 只在追击途中存在，一进射程就停下、误差归零。
   */
  targetPos: Waypoint | null
  /**
   * 开火判定的额外容差（px）。**服务端填 RANGE_SLACK，客户端填 0。**
   *
   * 这是整个 StepCtx 里唯一两端不同的字段，理由见 shared/constants.ts 的
   * RANGE_SLACK：同一份判定代码、两个时刻的 targetPos，怪在动时会算出不同
   * 结论，玩家看到的是「挥了一下、怪不掉血」。让服务端宽这一档，
   * 客户端认为够得着的服务端就一定也够得着。
   *
   * **只进开火判定，不进追击的 reach。** reach 决定「追到多近就停下打」，
   * 它影响位置；两端的 reach 不一样，预测与权威的落点就差一档，
   * 每个快照都要纠偏一次 —— 修掉一个瞬移，引入一个持续的小抖动。
   */
  rangeSlack: number
}

/** 钳进地图内，并把落在障碍里的位置推到最近可通行处 */
function settle(e: { x: number; y: number }, r: number, map: MapDef): void {
  e.x = Math.max(r, Math.min(map.width - r, e.x))
  e.y = Math.max(r, Math.min(map.height - r, e.y))
  const c = clampToWalkable(map, e.x, e.y)
  e.x = c.x
  e.y = c.y
}

/** 应用一条命令。返回本步立刻触发的动作（只有无蓄气技能会有） */
function applyCommand(p: PlayerState, cmd: Command, ctx: StepCtx): SimAction[] {
  switch (cmd.type) {
    case 'moveTo':
      if (!Number.isFinite(cmd.x) || !Number.isFinite(cmd.y)) return []
      p.targetId = null
      p.moveTarget = { x: cmd.x, y: cmd.y }
      p.path = pathTo(ctx.map, p.x, p.y, cmd.x, cmd.y)
      return []

    case 'attackTarget':
      p.targetId = cmd.id
      p.moveTarget = null
      p.path = []
      return []

    case 'stop':
      p.targetId = null
      p.moveTarget = null
      p.path = []
      return []

    case 'cast': {
      // 三道闸：这一槽存在吗、等级够吗、CD 走完了吗。
      // 协议层已经拦过越界 slot，这里是第二道 —— 那是校验，这是游戏规则
      const move = moveOf(p.cls, cmd.slot)
      if (!move) return []
      if (move.level > p.level) return []
      if (p.skillCds[cmd.slot] > 0) return []
      // 要锁定的招式（targeted / projectile）没锁目标就不开打：结算端
      // （applyTargeted / spawnProjectile）只能静默丢弃，而 CD 在下面就扣掉了
      //  —— 玩家看到的就是「技能放不出来还进 CD」。
      // 哪些招式要锁定只有 lockRangeOf 一处出处，见 shared/combat.ts
      if (lockRangeOf(move.spec) !== null) {
        // 自动锁定：客户端在没有有效目标时把挑好的那只一起带过来。
        // targetId 由 input 携带，和解重放读到同一个值，纠偏距离仍恒为 0
        if (cmd.targetId) p.targetId = cmd.targetId
        if (!p.targetId) return []
      }
      p.skillCds[cmd.slot] = move.cd
      const landing = cmd.x !== undefined && cmd.y !== undefined
        && Number.isFinite(cmd.x) && Number.isFinite(cmd.y)
        ? { x: cmd.x, y: cmd.y }
        : null
      if (landing) p.facing = Math.atan2(landing.y - p.y, landing.x - p.x)
      // 锁定型招式（targeted / projectile）的实际方向是朝锁定目标的，不是朝
      // 玩家当前朝向。不转过去的话，客户端沿 fx.facing 画的出膛闪光与刀光会
      // 落在背后（W3-T1 发现的回归）。带落点的锁定招也以目标为准 ——
      // 落点只是冗余输入，弹道与判定都走 targetId。
      if (lockRangeOf(move.spec) !== null && p.targetId && ctx.targetPos
        && Number.isFinite(ctx.targetPos.x) && Number.isFinite(ctx.targetPos.y)) {
        p.facing = Math.atan2(ctx.targetPos.y - p.y, ctx.targetPos.x - p.x)
      }
      if (move.castTime > 0) {
        p.castTarget = landing
        p.castSlot = cmd.slot
        p.castRemain = move.castTime
        p.anim = 'cast'
        return []
      }
      p.anim = 'attack'
      return [{ type: 'skill', slot: cmd.slot, tx: landing?.x, ty: landing?.y }]
    }
  }
}

/**
 * 沿 path 推进一个子步。一个子步内可能跨过多个 waypoint，
 * 所以用 budget 循环而不是「只朝 path[0] 走一步」——
 * 否则 string-pulling 之后相邻 waypoint 很近时会卡住不动。
 */
function advance(p: PlayerState, ctx: StepCtx): void {
  const x0 = p.x
  const y0 = p.y
  const dt = sanitizeDt(ctx.dt)
  let budget = ctx.speed * moveMulOf(p.statuses) * dt

  while (budget > 0 && p.path.length > 0) {
    const wp = p.path[0]
    const dx = wp.x - p.x
    const dy = wp.y - p.y
    const d = Math.hypot(dx, dy)
    if (d <= WAYPOINT_EPS || d <= budget) {
      p.x = wp.x
      p.y = wp.y
      p.path.shift()
      budget -= d
      continue
    }
    p.x += (dx / d) * budget
    p.y += (dy / d) * budget
    budget = 0
  }

  if (p.path.length === 0) p.moveTarget = null
  settle(p, PLAYER_R, ctx.map)
  if (p.x !== x0 || p.y !== y0) p.facing = Math.atan2(p.y - y0, p.x - x0)
  // vx/vy 对玩家是**派生量**，只进快照给渲染用；玩家不受击退，
  // 所以不需要像怪那样把它当输入。
  p.vx = dt > 0 ? (p.x - x0) / dt : 0
  p.vy = dt > 0 ? (p.y - y0) / dt : 0
}

/**
 * 玩家一个模拟子步。服务器与客户端调用同一份实现。
 * 纯函数：只读取参数、只改 p，不碰随机与时钟。
 *
 * A* 只在收到 moveTo（或追击重定向）那一步跑一次，路径存进 p.path，
 * 之后每子步只是沿 waypoint 推进——所以和解重放时从同一位置算出同一条路，
 * 纠偏距离仍恒为 0。
 */
export function stepPlayer(
  p: PlayerState, cmd: Command | null, ctx: StepCtx,
): SimAction[] {
  const actions: SimAction[] = []

  const dt = sanitizeDt(ctx.dt)
  const targetPos = ctx.targetPos
    && Number.isFinite(ctx.targetPos.x) && Number.isFinite(ctx.targetPos.y)
    ? ctx.targetPos
    : null
  p.attackCd = tickDown(p.attackCd, dt)
  for (let i = 0; i < p.skillCds.length; i++) {
    p.skillCds[i] = tickDown(p.skillCds[i], dt)
  }
  for (const t of tickStatuses(p.statuses, dt)) {
    actions.push({ type: 'statusTick', id: t.id, effect: t.effect, amount: t.amount })
  }

  if (p.dead) {
    p.respawn = tickDown(p.respawn, dt)
    p.vx = 0
    p.vy = 0
    p.path = []
    p.moveTarget = null
    p.targetId = null
    p.castTarget = null
    // 死亡中断蓄气，复活后不能续放死亡前的技能。
    p.castRemain = 0
    p.castSlot = -1
    if (p.respawn === 0) {
      // 复活：回中心村满血。不掉经验、不掉五铢、不掉背包（spec 第 8 节）
      p.dead = false
      p.hp = p.maxHp
      // 清空状态：带着中毒站起来会立刻又被毒一次，复活等于没复活
      p.statuses.length = 0
      p.x = ctx.map.spawnX
      p.y = ctx.map.spawnY
      p.anim = 'idle'
    } else {
      p.anim = 'dead'
    }
    // 本步开始时已死亡，旧状态跳不能在复活后作用于新生命。
    return []
  }

  // 昏迷 / 眩晕打断蓄气：官方「无法行动」包含正在读的条。
  // 不打断的话玩家被打晕 2 秒，醒来那一下照样把晕之前按的招放出来。
  // 这里整条丢掉（CD 已在起手时扣过，不退还），与死亡打断同式。
  if (actionBlockedOf(p.statuses) && p.castRemain > 0) {
    p.castRemain = 0
    p.castSlot = -1
    p.castTarget = null
    p.anim = 'idle'
  }

  // 蓄气中：不可移动、不可再出招，走完产生 castDone
  if (p.castRemain > 0) {
    const before = p.castRemain
    p.castRemain = tickDown(p.castRemain, dt)
    p.vx = 0
    p.vy = 0
    p.anim = 'cast'
    if (before > 0 && p.castRemain === 0) {
      actions.push({
        type: 'castDone', slot: p.castSlot,
        tx: p.castTarget?.x, ty: p.castTarget?.y,
      })
      p.castTarget = null
      p.castSlot = -1
    }
    return actions
  }

  const canAct = !actionBlockedOf(p.statuses)
  if (cmd && canAct) actions.push(...applyCommand(p, cmd, ctx))
  // 新起手的这一子步也要锁住移动与普攻；路径保留到蓄气结束后继续。
  if (p.castRemain > 0) {
    p.vx = 0
    p.vy = 0
    return actions
  }

  // 追击：目标超出射程就朝它走。目标挪出一格才重算路径——
  // 每子步重算等于每秒 60 次 A*，白烧 CPU 而且路径会抖。
  if (canAct && p.targetId && targetPos) {
    const reach = ctx.attackRange + PLAYER_R + MOB_R
    const far = Math.hypot(targetPos.x - p.x, targetPos.y - p.y) > reach
    if (far) {
      const stale = !p.moveTarget
        || Math.hypot(p.moveTarget.x - targetPos.x, p.moveTarget.y - targetPos.y) > CELL
      if (stale) {
        p.moveTarget = { x: targetPos.x, y: targetPos.y }
        p.path = pathTo(ctx.map, p.x, p.y, targetPos.x, targetPos.y)
      }
    } else {
      p.path = []
      p.moveTarget = null
    }
  }

  if (canAct) {
    advance(p, ctx)
  } else {
    p.vx = 0
    p.vy = 0
  }

  // 普攻：锁定目标进射程即出手，必中，没有几何判定
  if (
    canAct && p.targetId && targetPos && p.attackCd === 0
    && inRange(
      p.x, p.y, PLAYER_R, targetPos.x, targetPos.y, MOB_R,
      // 只有这一处加 slack，追击的 reach 不加 —— 见 StepCtx.rangeSlack
      ctx.attackRange + ctx.rangeSlack,
    )
  ) {
    p.attackCd = ctx.attackCd
    p.facing = Math.atan2(targetPos.y - p.y, targetPos.x - p.x)
    p.anim = 'attack'
    actions.push({ type: 'attack' })
  }

  // 本步出过招的话 anim 已经由出招分支设好，别覆盖。
  if (actions.length === 0) {
    // 用**实际位移**而不是 path 是否非空判断跑动：昏迷、移速归零、
    // 被障碍顶住时 path 都还在，但人没动，摆跑步姿势是骗人。
    if (Math.hypot(p.vx, p.vy) > 0.001) p.anim = 'run'
    else if (p.attackCd === 0) p.anim = 'idle'
  }

  return actions
}

/** 逐栋复制。**不用 Array.prototype.map**：reconcile 每 tick 都跑 clonePlayer，
 *  tests/perfReconcilerMap.test.ts 把 reconcile 期间的 map 调用数钉了上界 */
function cloneBuildings(list: readonly PlacedBuilding[] | undefined): PlacedBuilding[] {
  if (!Array.isArray(list)) return []
  const out: PlacedBuilding[] = []
  for (const b of list) out.push({ ...b })
  return out
}

export function clonePlayer(p: PlayerState): PlayerState {
  // path / moveTarget / castTarget 必须深拷贝：和解会把 clone 当新基准再重放一遍，
  // 浅拷贝会让重放里的 path.shift() 改到原件上，纠偏距离就不再是 0。
  return {
    ...p,
    inventory: p.inventory.map((s) => ({ ...s })),
    // equipped 是三个字段的普通对象，浅拷贝会让重放里的换装改到原件上
    equipped: { ...p.equipped },
    // bounty 同理：重放不会改它，但浅拷贝会让两份状态共用同一个对象
    bounty: p.bounty ? { ...p.bounty } : null,
    stats: { ...p.stats },
    // visited 同理要深拷贝：和解重放或探索进度变更都不该改到原件
    visited: [...p.visited],
    // homestead 是嵌套容器：重放/和解改了布局不能倒灌回原件。
    // 老测试夹具可能没有这个字段（类型之外的运行时输入），按空地退化
    homestead: {
      buildings: cloneBuildings(p.homestead?.buildings),
      expansions: Number.isSafeInteger(p.homestead?.expansions)
        ? (p.homestead?.expansions as number) : 0,
    },
    // skillCds 同理要深拷贝：重放会就地递减它
    skillCds: [...p.skillCds],
    // statuses 同理：重放会 tick 它、可能 splice 掉到期项
    statuses: cloneStatuses(p.statuses),
    path: p.path.map((w) => ({ ...w })),
    moveTarget: p.moveTarget ? { ...p.moveTarget } : null,
    castTarget: p.castTarget ? { ...p.castTarget } : null,
  }
}

export type MobAction =
  | { type: 'attack' }
  /**
   * 守关精英的范围重击。**起手走完那一刻才吐**，不是按下去就吐 ——
   * 起手期间玩家该有机会走出圈去。见 shared/mobs.ts 的 SLAM_* 三个常量
   */
  | { type: 'slam' }
  /** 怪身上的 DoT 跳。和玩家那边同一个套路：sim 吐动作、服务端结算 */
  | { type: 'statusTick'; id: StatusId; effect: 'dot' | 'regen'; amount: number }

/**
 * 怪物一个模拟子步。极简 AI：
 * 绕出生点走定半径圆 → 玩家进 senseRange 就直线追 → 进 attackRange 就按 CD 出手。
 * 与 stepPlayer 一样是纯函数，不碰随机与时钟。
 *
 * 追击刻意不寻路（spec 第 4.8 节）：怪直接朝玩家走，撞障碍就被 settle 卡住。
 * 代价是玩家可以隔着断墙风筝怪，这是明知并接受的。
 */
export function stepMob(
  m: MobState, dt: number, map: MapDef, target: Waypoint | null,
): MobAction[] {
  const actions: MobAction[] = []
  // 坏存档 / 脏数据可能带着 MOBS 里没有的 type：`MOBS['toString']` 这种原型链
  // 键是真值（函数），直接读 cfg.senseRange / cfg.speed 会得到 undefined，进而
  // 把 NaN 写进坐标、settle 后瞬移到地图边缘。与 resolveMobAttack 同口径：
  // 没有合法配置就当成这一帧什么都没做。
  const cfg = typeof m.type === 'string'
    && Object.prototype.hasOwnProperty.call(MOBS, m.type) ? MOBS[m.type] : undefined
  dt = sanitizeDt(dt)

  m.attackCd = tickDown(m.attackCd, dt)
  m.hitstop = tickDown(m.hitstop, dt)
  for (const t of tickStatuses(m.statuses, dt)) {
    actions.push({ type: 'statusTick', id: t.id, effect: t.effect, amount: t.amount })
  }

  if (m.dead) {
    m.respawn = tickDown(m.respawn, dt)
    m.vx = 0
    m.vy = 0
    m.anim = 'dead'
    // 尸体不该在读条
    m.windup = 0
    if (m.respawn === 0) {
      m.dead = false
      m.hp = m.maxHp
      m.statuses.length = 0
      m.hitstop = 0
      m.patrolPhase = 0
      m.attackCount = 0
      // 相位 0 在圆心正右方，与 newMob 的初始位置一致
      m.x = m.spawnX + PATROL_RADIUS
      m.y = m.spawnY
      m.facing = 0
      m.lastHitBy = null
      m.anim = 'idle'
    }
    // 重生会先恢复存活，不能再把死亡期间的旧状态跳交给结算端。
    return []
  }

  const slowK = moveMulOf(m.statuses)

  // 击退硬直与昏迷共用这一段：昏迷时 vx/vy 本来是 0，
  // 走这里的效果正好是「站着不动、也不出手」，与官方「无法行动」一致
  if (m.hitstop > 0 || actionBlockedOf(m.statuses)) {
    // 硬直期间 AI 不接管速度：击退是靠 vx/vy 推的，衰减而不清零
    m.x += m.vx * dt
    m.y += m.vy * dt
    m.vx *= KNOCKBACK_FRICTION
    m.vy *= KNOCKBACK_FRICTION
    const speed = Math.hypot(m.vx, m.vy)
    if (speed < 5) {
      m.vx = 0
      m.vy = 0
    }
    // 速度归零之后不能再摆跑步姿势（昏迷时 vx/vy 本来就是 0）
    m.anim = speed >= 5 ? 'run' : 'idle'
    settle(m, MOB_R, map)
    return actions
  }

  /**
   * 起手中：站着不动，读条走完就砸。
   *
   * **在追击 / 巡逻那一大段之前**处理，因为起手期间这只怪什么别的都不做 ——
   * 也因此**目标跑开了照样砸**：砸的是地方，不是人。那正是「躲得开」的意思。
   *
   * 硬直与昏迷那一段在更前面，所以定住的时候起手不推进 —— 定住就是定住。
   */
  if (m.windup > 0) {
    m.vx = 0
    m.vy = 0
    m.anim = 'cast'
    m.windup = tickDown(m.windup, dt)
    if (m.windup === 0) actions.push({ type: 'slam' })
    return actions
  }

  if (!cfg) return actions

  const dist = target ? Math.hypot(target.x - m.x, target.y - m.y) : Infinity

  if (target && dist <= cfg.senseRange) {
    if (dist <= cfg.attackRange + MOB_R + PLAYER_R) {
      m.vx = 0
      m.vy = 0
      m.facing = Math.atan2(target.y - m.y, target.x - m.x)
      // 出招是事件：CD 刚开始走的一小段仍读 attack，快照才拿得到这一帧。
      // 窗口比任何怪的 attackCd 都短，不会变成「一直在挥」。
      m.anim = cfg.attackCd - m.attackCd < MOB_ATTACK_ANIM_S ? 'attack' : 'idle'
      if (m.attackCd === 0) {
        m.attackCd = cfg.attackCd
        m.attackCount++
        // 每第 SLAM_EVERY 次换成重击。**只有精英**，而且不是随机的 ——
        // 玩家数得出来，才谈得上预判
        if (m.elite && m.attackCount % SLAM_EVERY === 0) {
          m.windup = SLAM_WINDUP_S
          m.anim = 'cast'
        } else {
          m.anim = 'attack'
          actions.push({ type: 'attack' })
        }
      }
    } else {
      const ux = (target.x - m.x) / dist
      const uy = (target.y - m.y) / dist
      const speed = cfg.speed * slowK
      m.vx = ux * speed
      m.vy = uy * speed
      m.x += ux * speed * dt
      m.y += uy * speed * dt
      m.facing = Math.atan2(uy, ux)
      m.anim = 'run'
    }
  } else {
    // 巡逻：相位匀速推进，位置朝相位对应的圆上点走（而不是直接赋值）——
    // 直接赋值会让「刚丢掉目标」的那一步瞬移回圆上。
    // 切向速度 PATROL_OMEGA × PATROL_RADIUS = 48 px/s 低于最慢的怪 60，所以追得上。
    const x0 = m.x
    const y0 = m.y
    m.patrolPhase += PATROL_OMEGA * slowK * dt
    const tx = m.spawnX + Math.cos(m.patrolPhase) * PATROL_RADIUS
    const ty = m.spawnY + Math.sin(m.patrolPhase) * PATROL_RADIUS
    const d = Math.hypot(tx - m.x, ty - m.y)
    const step = cfg.speed * slowK * dt
    if (d <= step || d === 0) {
      m.x = tx
      m.y = ty
    } else {
      m.x += ((tx - m.x) / d) * step
      m.y += ((ty - m.y) / d) * step
    }
    if (m.x !== x0 || m.y !== y0) m.facing = Math.atan2(m.y - y0, m.x - x0)
    m.vx = dt > 0 ? (m.x - x0) / dt : 0
    m.vy = dt > 0 ? (m.y - y0) / dt : 0
    m.anim = 'run'
  }

  settle(m, MOB_R, map)
  return actions
}

/**
 * 弹丸一个子步。返回 false 表示应销毁（超程或出界）。
 * 追踪目标：每步把速度方向重新指向目标，速率不变。
 * 命中判定不在这里做——那需要读房间里的怪，属于服务端职责。
 * 障碍不拦弹丸：普攻锁定必中，被墙挡下会与「必中」自相矛盾（spec 第 4.7 节）。
 */
export function stepProjectile(
  pr: ProjectileState, dt: number, map: MapDef, targetPos: Waypoint | null,
): boolean {
  // 坐标已毒（NaN/Infinity）的弹丸判销毁，永生会泄漏且位置 NaN 永不触界。
  if (!Number.isFinite(pr.x) || !Number.isFinite(pr.y)
    || !Number.isFinite(pr.vx) || !Number.isFinite(pr.vy)
    || !Number.isFinite(pr.traveled) || !Number.isFinite(pr.maxRange)) {
    return false
  }
  dt = sanitizeDt(dt)
  // 零速度弹丸位置与 traveled 都不动，既不超程也不触界，会永远留在 projectiles
  // 里泄漏。让它按 dt 消耗寿命（traveled 当存活时间用），到 maxRange 就销毁；
  // 期间位置不变，仍能命中后来走进射程的目标，不会提前剥夺命中机会。
  // vx/vy 已守成有限数，hypot===0 当且仅当两个分量都为 0，这个判据逐位等价，
  // 却省掉了「没有追踪目标」那一大常见路径开头的开方。
  if (pr.vx === 0 && pr.vy === 0) {
    pr.traveled += dt
    if (pr.traveled >= pr.maxRange) return false
    return true
  }
  // 追踪目标非有限时 dx/d 会是 Infinity/Infinity=NaN，把弹丸毒成 NaN 当帧穿透所有目标
  if (targetPos && Number.isFinite(targetPos.x) && Number.isFinite(targetPos.y)) {
    const dx = targetPos.x - pr.x
    const dy = targetPos.y - pr.y
    const d = Math.hypot(dx, dy)
    if (d > 0.001) {
      // speed 只在真的重定向时才需要；这时 vx/vy 还没被改过，取到的值与
      // 原来「一开头就算」逐位相同。注意 traveled 仍按重定向后的速度现算，
      // 不复用 speed——那个乘积的舍入差会改变 maxRange 的存活判定。
      const speed = Math.hypot(pr.vx, pr.vy)
      pr.vx = (dx / d) * speed
      pr.vy = (dy / d) * speed
    }
  }
  pr.x += pr.vx * dt
  pr.y += pr.vy * dt
  pr.traveled += Math.hypot(pr.vx * dt, pr.vy * dt)
  if (pr.traveled >= pr.maxRange) return false
  if (pr.x < 0 || pr.x > map.width || pr.y < 0 || pr.y > map.height) return false
  return true
}
