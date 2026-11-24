/**
 * 按键计数的频率闸。第 2 轮用它挡两件事：
 * 按可信来源地址限建连，以及解析 `join` 之后按角色凭据限入场尝试。
 *
 * **用令牌桶而不是「N 秒内 M 次」的固定窗口。** 固定窗口在窗口边界上会放过
 * 两倍的量（窗口末尾 M 次、下一个窗口开头又 M 次），而这里最怕的恰恰是
 * 一批人同时重连那种成串的请求；桶的容量与回充速率正好分开表达
 * 「一次能来多少」和「平均每秒能来多少」这两件不同的事。
 *
 * 阈值本身不在这里定，见 shared/constants.ts 的 CONNECT_BURST 一段 ——
 * 那里写了「同一出口地址下的合法玩家」是怎么算出来的。
 */
import { createClockDiscipline, type ClockDiscipline } from './clockDiscipline'

export interface AttemptLimiterArgs {
  /** 桶容量：一次最多放过多少 */
  burst: number
  /** 每秒回充多少 */
  perSec: number
  /** 取当前时刻（毫秒）。单测注入假时钟，不给就用 Date.now */
  now?: () => number
  /**
   * 桶表最多保留多少个键。默认 20000：正常情况下连接数与角色数都远小于它，
   * 但键是外部可控的（来源地址、登录凭据），不设上限的话攻击者用一批假
   * token/地址就能让这张只在 prune 时才收缩的表一直涨。
   */
  maxBuckets?: number
  /** 单调钟，与 ConnectionWatch 共用同一套前跳识别；缺省时行为不变 */
  monotonicNow?: () => number
  forwardJumpThresholdMs?: number
}

interface Bucket {
  tokens: number
  at: number
}

export class AttemptLimiter {
  private readonly burst: number
  private readonly perSec: number
  private readonly now: () => number
  private readonly maxBuckets: number
  private readonly clock: ClockDiscipline
  private readonly buckets = new Map<string, Bucket>()

  constructor(args: AttemptLimiterArgs) {
    this.burst = args.burst
    this.perSec = args.perSec
    this.now = args.now ?? Date.now
    this.maxBuckets = args.maxBuckets ?? 20_000
    this.clock = createClockDiscipline({
      now: args.now,
      monotonicNow: args.monotonicNow,
      forwardJumpThresholdMs: args.forwardJumpThresholdMs,
    })
  }

  /**
   * 墙钟跳变时把桶的计时原点整体平移。与 ConnectionWatch 平移期限是同一条规矩：
   * NTP 校准 / VM 恢复凭空多出来的墙钟时间不能算进回充，否则攻击者白拿一桶
   * 新配额，限流闸在重启恢复的一瞬间形同虚设。
   */
  private shiftBuckets(shift: number): void {
    if (shift === 0) return
    for (const b of this.buckets.values()) b.at += shift
  }

  /** 放行返回 true 并扣掉一个令牌；超限返回 false（不扣，也不惩罚性延长） */
  take(key: string): boolean {
    // 连一个完整令牌都放不下的桶不能放行，包括第一次见到的键。
    if (this.burst < 1) return false
    // 坏时钟下 `b.tokens + NaN` 会把令牌变成 NaN，而 `NaN < 1` 为 false
    // 会让这张闸无限放行。时间不可信时宁可全部拒绝，恢复后自然放行。
    // 先按原始读数判坏，再让共享时钟做跳变识别（它坏读数时会回退到上次有效值）。
    if (!Number.isFinite(this.now())) return false
    const sample = this.clock.sample()
    this.shiftBuckets(sample.shift)
    const t = sample.wall
    const b = this.buckets.get(key)
    if (!b) {
      // 满表时拒绝新键而不是挤掉旧桶：挤掉旧桶等于让攻击者用一批新键
      // 把自己的配额反复清零。已有的键照常放行，表满也只影响新来的键。
      if (this.buckets.size >= this.maxBuckets) return false
      this.buckets.set(key, { tokens: this.burst - 1, at: t })
      return true
    }
    // **回拨的那段时间不算数。** Date.now 会被 NTP 校时、虚拟机从挂起中
    // 恢复拨回去；不夹住的话 `tokens + 负数` 会变成负数，一个正常地址
    // 在接下来的一段时间里一直取不到令牌 —— 自己把自己限流了。
    const dt = Math.max(0, t - b.at)
    b.tokens = Math.min(this.burst, b.tokens + (dt / 1000) * this.perSec)
    b.at = t
    if (b.tokens < 1) return false
    b.tokens -= 1
    return true
  }

  /**
   * 扔掉已经回满的桶。**必须定期调用**：不清的话这张表每见过一个新地址就多
   * 一条，跑上几个月就是一张再也不会被查到的地址表在吃内存。
   * 回满的桶和一条没见过的键行为完全一样，所以删掉不改变任何判定。
   */
  prune(): void {
    if (!Number.isFinite(this.now())) return
    const sample = this.clock.sample()
    this.shiftBuckets(sample.shift)
    const t = sample.wall
    for (const [key, b] of this.buckets) {
      // 回拨时 dt 是负数，桶看起来更不满，不会被误删 —— 与 take 的夹法同向
      if (b.tokens + ((t - b.at) / 1000) * this.perSec >= this.burst) {
        this.buckets.delete(key)
      }
    }
  }

  /** 表里还有多少个键。给单测断言 prune 真的清掉了东西 */
  get size(): number {
    return this.buckets.size
  }
}

/** 第 2 轮的两道闸。分开两个桶：一个人的建连行为不该吃掉同一出口下别人的入场配额 */
export interface ConnectionLimits {
  /** 按可信来源地址限建连 */
  connects: AttemptLimiter
  /** 按角色凭据限入场尝试 */
  joins: AttemptLimiter
}
