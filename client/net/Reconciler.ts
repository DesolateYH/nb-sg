import { CLASSES, attackCdFor, attackRangeOf, castTimeOf } from '../../shared/classes'
import { SIM_DT } from '../../shared/constants'
import { pathTo, type MapDef } from '../../shared/map'
import type { PlayerNet, SelfNet } from '../../shared/protocol'
import { clonePlayer, stepPlayer, type StepCtx } from '../../shared/sim'
import type { Input, PlayerState, SimAction, Waypoint } from '../../shared/types'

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

  init(p: PlayerState): void {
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
    const cfg = CLASSES[p.cls]
    return {
      dt: SIM_DT,
      map,
      speed: cfg.speed,
      attackCd: attackCdFor(p.cls, p.level),
      skillCd: cfg.skillCd,
      castTime: castTimeOf(p.cls),
      attackRange: attackRangeOf(p.cls),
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
    base.stun = net.stun
    base.slow = net.slow
    base.dead = net.dead
    base.respawn = net.respawn
    base.exp = self.exp
    base.wuzhu = self.wuzhu
    base.hasSkill = self.hasSkill
    base.attackCd = self.attackCd
    base.skillCd = self.skillCd
    base.castRemain = self.castRemain
    base.inventory = self.inventory.map((s) => ({ ...s }))
    base.targetId = self.targetId
    base.moveTarget = self.moveTarget ? { ...self.moveTarget } : null
    // 摇杆方向也必须来自权威侧，否则 pending 里「命令之前的 null 子步」
    // 会拿着当前方向空跑位移。理由见 shared/protocol.ts 的 SelfNet.moveDir
    base.moveDir = self.moveDir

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
    for (const input of this.pending) stepPlayer(base, input.cmd, ctx)

    this.state = base
    return Math.hypot(base.x - prevX, base.y - prevY)
  }
}
