import { CLASSES, castTimeOf } from '../../shared/classes'
import { SIM_DT } from '../../shared/constants'
import type { MapDef } from '../../shared/map'
import type { PlayerNet, SelfNet } from '../../shared/protocol'
import { clonePlayer, stepPlayer } from '../../shared/sim'
import type { Input, PlayerState } from '../../shared/types'

/**
 * 本地预测与服务器和解。
 *
 * 预测：每采样一个输入就立刻在本地跑一遍 stepPlayer，并把输入压进 pending。
 * 和解：服务器快照到达后，丢掉已确认的输入，把服务器状态作为新基准，
 *       再把剩下的 pending 重放一遍——因为两端跑的是 shared/sim 里的同一份代码，
 *       无丢包时重放结果与本地预测逐位相同，纠偏距离为 0，画面不会抖。
 */
export class Reconciler {
  private state: PlayerState | null = null
  private pending: Input[] = []

  init(p: PlayerState): void {
    this.state = p
    this.pending = []
  }

  get local(): PlayerState {
    if (!this.state) throw new Error('Reconciler 未 init')
    return this.state
  }

  get pendingCount(): number {
    return this.pending.length
  }

  private step(p: PlayerState, input: Input, map: MapDef): void {
    const cfg = CLASSES[p.cls]
    stepPlayer(p, input, SIM_DT, map, cfg.speed, cfg.attackCd, cfg.skillCd, castTimeOf(p.cls))
  }

  predict(input: Input, map: MapDef): void {
    const p = this.local
    this.pending.push(input)
    this.step(p, input, map)
  }

  /** 返回本次纠偏的距离（px），调用方据此决定是否平滑过渡 */
  reconcile(net: PlayerNet, self: SelfNet, ackSeq: number, map: MapDef): number {
    const prev = this.local
    const prevX = prev.x
    const prevY = prev.y

    this.pending = this.pending.filter((i) => i.seq > ackSeq)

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

    for (const input of this.pending) this.step(base, input, map)

    this.state = base
    return Math.hypot(base.x - prevX, base.y - prevY)
  }
}
