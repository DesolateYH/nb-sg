import { CLASSES, attackCdFor, attackRangeOf, castTimeOf, isClassId, maxHpFor } from '../../shared/classes'
import { CENTER_X, CENTER_Y, SIM_DT } from '../../shared/constants'
import { equipBonus } from '../../shared/equip'
import { pathTo, type MapDef } from '../../shared/map'
import type { PlayerNet, SelfNet } from '../../shared/protocol'
import { clonePlayer, stepPlayer, type StepCtx } from '../../shared/sim'
import { knownStatuses } from '../../shared/status'
import type { ClassId, Input, PlayerState, SimAction, Waypoint } from '../../shared/types'

/**
 * 一条 path 记账。和解要用 ackSeq 那一刻的 path 当重放基准——
 * 客户端当前的 path 已经走得更短了，直接拿来用会跳过 waypoint。
 */
interface PathMark {
  seq: number
  path: Waypoint[]
  moveTarget: Waypoint | null
}

/** 记账条数上限。正常只有十几条（一个 RTT 的子步数），这是防泄漏的兜底 */
const MAX_MARKS = 400

/** 小于这个距离的纠偏直接忽略。每帧都平滑一次的话画面永远在追 */
const DRIFT_IGNORE_PX = 2
/**
 * 超过这个距离就**直接吸附**，不做平滑。
 *
 * 平滑那条路是给「丢包补上」准备的：几十像素、100ms 追回来，看不出瞬移。
 * 回城符不是纠偏而是**瞬移**——一千多像素还去平滑的话，人会用 100ms
 * 横穿整张地图，读起来像开了挂。240 的位置：最快的职业 220 px/s 跑一秒
 * 也就这么远，超过它的位移不可能是「预测错了」。
 */
const DRIFT_SNAP_PX = 240

/** 这次纠偏该怎么落地。判据抽出来是为了能断言，它在画面上只表现为「抖没抖」 */
export function driftMode(drift: number): 'ignore' | 'smooth' | 'snap' {
  // 非有限纠偏距离说明某端坐标已经坏了：量不出来就不该动。
  // smooth 会把人往 NaN 里插一帧，snap 会把人钉到坏坐标上——都比不动更糟。
  if (!Number.isFinite(drift)) return 'ignore'
  if (drift <= DRIFT_IGNORE_PX) return 'ignore'
  if (drift >= DRIFT_SNAP_PX) return 'snap'
  return 'smooth'
}

/**
 * 快照里所有会被和解拷进本地基准的数值字段都必须有限。
 *
 * 原来只守了 net.x / net.y —— 坐标坏了确实最危险（会把本地位置钉到 NaN，
 * 之后连纠偏距离都算不出来）。但同一份坏快照里的 hp / maxHp / vx / vy /
 * facing / level / respawn，以及 self 的 exp / wuzhu / attackCd / skillCds
 * 同样会被逐字段抄进基准：NaN 生命会让血条画出 NaN、让复活判定失效；
 * 非有限攻击 CD 会在重放里毒掉下次出招。它们来自同一个不可信源，
 * 值得和坐标一样整单丢弃，而不是部分采纳。
 */
export function validReconcileFrame(net: PlayerNet, self: SelfNet): boolean {
  const netNums = [
    net.x, net.y, net.vx, net.vy, net.facing,
    net.hp, net.maxHp, net.level, net.respawn, net.kills,
  ]
  if (netNums.some((n) => typeof n !== 'number' || !Number.isFinite(n))) return false
  const selfNums = [self.exp, self.expNext, self.wuzhu, self.attackCd, self.castRemain]
  if (selfNums.some((n) => typeof n !== 'number' || !Number.isFinite(n))) return false
  if (!Array.isArray(self.skillCds)) return false
  if (self.skillCds.some((n) => typeof n !== 'number' || !Number.isFinite(n))) return false
  // 落点会被 reconcile / netToState 直接送进 pathTo：坐标非有限时寻路算出
  // NaN 或空路径，本地角色卡在原地。锁定目标同理会被当 id 去查表。
  if (self.moveTarget !== null && self.moveTarget !== undefined) {
    if (typeof self.moveTarget !== 'object') return false
    if (!Number.isFinite(self.moveTarget.x) || !Number.isFinite(self.moveTarget.y)) return false
  }
  if (self.targetId !== null && self.targetId !== undefined
    && typeof self.targetId !== 'string') return false
  return true
}

/**
 * 首帧基准的数值守门。
 *
 * `init` 收到的第一帧同样来自不可信线路：后面每一帧都会被
 * `validReconcileFrame` 整单拒掉，可一旦 NaN 已经被写进基准，
 * 拒帧只会让本地永远停在那份坏状态上（纠偏距离也算不出来）。
 * 所以入口先把会被预测读取的数值收敛成有限值，合法首帧逐位不变。
 */
function finiteBaseline(p: PlayerState): void {
  if (!Number.isFinite(p.x)) p.x = CENTER_X
  if (!Number.isFinite(p.y)) p.y = CENTER_Y
  if (!Number.isFinite(p.vx)) p.vx = 0
  if (!Number.isFinite(p.vy)) p.vy = 0
  if (!Number.isFinite(p.facing)) p.facing = 0
  if (!Number.isFinite(p.level) || p.level < 1) p.level = 1
  if (!Number.isFinite(p.maxHp) || p.maxHp <= 0) {
    p.maxHp = maxHpFor(isClassId(p.cls) ? p.cls : 'jianshi', p.level)
  }
  if (!Number.isFinite(p.hp) || p.hp <= 0) p.hp = p.maxHp
  if (!Number.isFinite(p.exp) || p.exp < 0) p.exp = 0
  if (!Number.isFinite(p.wuzhu) || p.wuzhu < 0) p.wuzhu = 0
  if (!Number.isFinite(p.attackCd)) p.attackCd = 0
  if (!Number.isFinite(p.castRemain)) p.castRemain = 0
  if (!Number.isFinite(p.respawn)) p.respawn = 0
  if (!Array.isArray(p.skillCds)) p.skillCds = []
  p.skillCds = p.skillCds.map((n) => (Number.isFinite(n) ? n : 0))
  // 落点坐标非有限时，netToState 已经用它算过一次 path；把落点清掉的同时
  // 也要清掉那份派生路径，否则本地会照着坏路径继续走。
  if (p.moveTarget !== null && p.moveTarget !== undefined) {
    if (typeof p.moveTarget !== 'object'
      || !Number.isFinite(p.moveTarget.x) || !Number.isFinite(p.moveTarget.y)) {
      p.moveTarget = null
      p.path = []
    }
  }
  if (p.targetId !== null && p.targetId !== undefined && typeof p.targetId !== 'string') {
    p.targetId = null
  }
}

function sameWaypoint(a: Waypoint | null, b: Waypoint | null): boolean {
  if (a === null || b === null) return a === b
  return a.x === b.x && a.y === b.y
}

/**
 * 本地预测与服务器和解。
 *
 * 预测：每采样一个输入就立刻在本地跑一遍 stepPlayer，并把输入压进 pending。
 * 和解：服务器快照到达后，丢掉已确认的输入，把服务器状态作为新基准，
 *       再把剩下的 pending 重放一遍——因为两端跑的是 shared/sim 里的同一份代码，
 *       无丢包时重放结果与本地预测逐位相同，纠偏距离为 0，画面不会抖。
 *
 * path 是派生状态、不进协议，所以基准里的 path 靠 marks 记账还原；
 * 服务端与本地的 moveTarget 对不上时（命令被配额抹掉）改为重算，自愈。
 */
export class Reconciler {
  private state: PlayerState | null = null
  private pending: Input[] = []
  private marks: PathMark[] = []
  /** init 时的合法职业：快照若带来未知 cls，预测参数退回这一份 */
  private localCls: ClassId = 'jianshi'

  init(p: PlayerState): void {
    // 先克隆再动：直接在 p 上改 statuses 等于改写调用方的对象，
    // 而调用方在 init 之后还会继续用它（后续 r.local 与它成了同一份）。
    p = clonePlayer(p)
    // 首帧的坏数值在入口就收敛，别让 NaN 基准永久留在本地
    finiteBaseline(p)
    // 首个快照/存档也可能来自比客户端新的服务端：未知 id 在入口就滤掉，
    // 否则下一帧 predict -> stepPlayer -> tickStatuses 会读 undefined 抛错。
    p.statuses = knownStatuses(p.statuses)
    if (isClassId(p.cls)) this.localCls = p.cls
    this.state = p
    this.pending = []
    this.marks = []
  }

  get local(): PlayerState {
    if (!this.state) throw new Error('Reconciler 未 init')
    return this.state
  }

  get pendingCount(): number {
    return this.pending.length
  }

  private ctxFor(p: PlayerState, map: MapDef, targetPos: Waypoint | null): StepCtx {
    // 快照里的 cls 没经过入职校验（协议只校验上行消息）：未知 id 会让
    // CLASSES[p.cls] 为 undefined，下一帧预测直接崩在 .speed。退回 init
    // 时的合法职业参数，让坏快照只影响显示、不打断整个消息回调。
    const cls = isClassId(p.cls) ? p.cls : this.localCls
    const cfg = CLASSES[cls]
    return {
      dt: SIM_DT,
      map,
      speed: cfg.speed,
      attackCd: attackCdFor(cls, p.level, equipBonus(p.equipped)),
      attackRange: attackRangeOf(cls),
      // **客户端一律 0。** 服务端那侧填 RANGE_SLACK，比这边宽 ——
      // 于是「本地认为够得着」蕴含「服务端也够得着」，空挥消失。
      // 反过来给客户端加 slack 就等于本地射程变长，那才是真的假动作
      rangeSlack: 0,
      targetPos,
    }
  }

  /**
   * 返回本步预测出的动作。调用方据此立刻播本地特效——不等服务器回包，
   * 否则本地出招要迟半个 RTT 才看得见。
   * 只有这里的返回值该触发表现：reconcile 里的重放是同一批输入跑第二遍，
   * 它的返回值被丢掉，不然纠偏一次就会重复播一次特效。
   */
  predict(input: Input, map: MapDef, targetPos: Waypoint | null): SimAction[] {
    const p = this.local
    this.pending.push(input)
    const actions = stepPlayer(p, input.cmd, this.ctxFor(p, map, targetPos))
    this.marks.push({
      seq: input.seq,
      path: p.path.map((w) => ({ ...w })),
      moveTarget: p.moveTarget ? { ...p.moveTarget } : null,
    })
    if (this.marks.length > MAX_MARKS) this.marks.splice(0, this.marks.length - MAX_MARKS)
    return actions
  }

  /** 返回本次纠偏的距离（px），调用方据此决定是否平滑过渡 */
  reconcile(
    net: PlayerNet, self: SelfNet, ackSeq: number, map: MapDef,
    targetPos: Waypoint | null,
  ): number {
    const prev = this.local
    const prevX = prev.x
    const prevY = prev.y

    // 快照数值坏了就整单丢掉：拿 NaN 当基准重放只会把本地状态也毒掉，
    // 而这一单里其余字段同样来自同一个坏源，不值得部分采纳。
    // 距离回 0（= driftMode 的 ignore），调用方什么都不做，等下一 tick 的新快照。
    if (!validReconcileFrame(net, self)) return 0

    const mark = this.marks.find((m) => m.seq === ackSeq) ?? null
    this.pending = this.pending.filter((i) => i.seq > ackSeq)
    this.marks = this.marks.filter((m) => m.seq > ackSeq)

    const base = clonePlayer(prev)
    base.x = net.x
    base.y = net.y
    base.vx = net.vx
    base.vy = net.vy
    base.facing = net.facing
    base.hp = net.hp
    base.maxHp = net.maxHp
    base.level = net.level
    // acc 补 0：客户端每次和解都会重置它，所以客户端实际上永远跳不到
    // ——正合意，伤害一律不预测（HP 只走快照）。
    // knownStatuses：快照可能带着本客户端不认识的 id（滚动发布），
    // 它们不能进本地预测与人物页；远处玩家仍由 iconRow / auraFor 自行过滤。
    base.statuses = knownStatuses(net.statuses).map((s) => ({ ...s, acc: 0 }))
    base.dead = net.dead
    base.respawn = net.respawn
    base.exp = self.exp
    base.wuzhu = self.wuzhu
    base.attackCd = self.attackCd
    base.skillCds = [...self.skillCds]
    base.castRemain = self.castRemain
    base.inventory = self.inventory.map((s) => ({ ...s }))
    // 装备也要以**权威值**为准。用 clone 带过来的「现在」那份，
    // 换装那一刻的重放会拿着新装备去跑 ack 之前的子步，攻速对不上、
    // 纠偏距离不再恒为 0 —— 和 moveTarget / targetId 是同一条路
    base.equipped = { ...self.equipped }
    base.bounty = self.bounty ? { ...self.bounty } : null
    /**
     * **踏勘过的驿站也要跟着和解。** 漏了这一行的后果是它只在进房那一刻
     * 从首个快照里读一次：之后走到新的驿站碑前，服务端记下了、也报了那句
     * 「踏勘了xx驿」，但客户端的 visited 一直是老的 —— 驿站页里那一行仍然
     * 灰着写「还没到过」，全屏地图上那座碑也一直是暗的。
     * 这个 bug 是拍全屏地图时发现的：标题写着「驿站 1 / 9」而服务端有 4 座。
     */
    base.visited = [...self.visited]
    base.stats = { ...self.stats }
    base.targetId = self.targetId
    base.moveTarget = self.moveTarget ? { ...self.moveTarget } : null

    // 落点一致就用记账里的 path（精确）；对不上说明服务端抹掉或换了命令，
    // 改为按服务端的落点从服务端位置重算（自愈）。
    if (mark && sameWaypoint(mark.moveTarget, self.moveTarget)) {
      base.path = mark.path.map((w) => ({ ...w }))
    } else if (self.moveTarget) {
      base.path = pathTo(map, net.x, net.y, self.moveTarget.x, self.moveTarget.y)
    } else {
      base.path = []
    }

    // 重放。targetPos 对所有重放步用同一个值——它只在追击途中影响结果，
    // 误差上限是一个 RTT 内怪的位移，且一进射程就归零。
    const ctx = this.ctxFor(base, map, targetPos)
    // 直接填表，省掉 this.marks.map 造出的元组中间数组（每 tick 都跑）。
    const marksBySeq = new Map<number, PathMark>()
    for (const m of this.marks) marksBySeq.set(m.seq, m)
    for (const input of this.pending) {
      stepPlayer(base, input.cmd, ctx)
      // 纠偏后 moveTo 可能从新起点寻路；后续 ack 必须取重放后的路径，
      // 否则落点虽相同，仍会把纠偏前的绕路重新带回来。
      const pendingMark = marksBySeq.get(input.seq)
      if (pendingMark) {
        pendingMark.path = base.path.map((w) => ({ ...w }))
        pendingMark.moveTarget = base.moveTarget ? { ...base.moveTarget } : null
      }
    }

    this.state = base
    return Math.hypot(base.x - prevX, base.y - prevY)
  }
}
