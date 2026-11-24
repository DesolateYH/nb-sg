/**
 * 墙钟跳变识别 —— 给「连接期限」这类绝对时刻计时用的守门层。
 *
 * 问题：期限存的是墙钟绝对时刻（Date.now()）。NTP 校准、VM 挂起恢复会让墙钟
 * 一次跳几分钟到一天，所有期限同时到点：一次踢光所有连接，连正在玩的也走。
 * 回拨早已有对称处理（整体平移期限），前跳却一直没人管 —— 因为「真正的前跳」
 * 和「事件循环阻塞两分钟后墙钟正常走过两分钟」从墙钟单点读数上无法区分。
 *
 * 破局点是第二个钟：**单调钟**（process.hrtime / performance.now）。它跟墙钟
 * 同向走但不受 NTP/VM 恢复影响。墙钟大跳而单调钟没跟着跳，就是校准；两者一起
 * 走过大间隔，只是事件循环卡了一下，不是跳变。
 *
 * ⚠ 单调源是可注入且缺省关闭的：既有调用只喂一个 `now()`，行为与以前逐字一致。
 * 不做协议 / 存档 / 部署改动，也不碰游戏 tick。
 */

export type ClockKind = 'none' | 'forward' | 'backward'

export interface ClockSample {
  /** 本轮读到的墙钟时刻，调用方拿它当新的时间基准 */
  wall: number
  kind: ClockKind
  /** 所有期限需要平移的量：正=前跳后整体后移，负=回拨后整体前移；none 为 0 */
  shift: number
  wallDelta: number
  monoDelta: number
}

export interface ClockDisciplineArgs {
  now: () => number
  /** 单调时钟（毫秒）。缺省不做前跳识别，保持既有墙钟单点大跳语义 */
  monotonicNow?: () => number
  /** 前跳阈值，默认 60s —— 远大于 1s 的扫描周期，正常卡顿不会触发 */
  forwardThresholdMs?: number
}

/**
 * 默认 2 秒（两个扫描周期）。阈值只需要盖过采样抖动，不需要盖过「长卡顿」——
 * 真卡顿时单调钟和墙钟一起走过大间隔，比较两者增量就不会误判。
 * 必须明显小于 pongTimeoutMs（30s），否则常见的 45s NTP 步进会先触发失活、
 * 期限还没平移连接就被踢光，修复等于没做。
 */
export const DEFAULT_FORWARD_THRESHOLD_MS = 2_000

/** Node 自带的单调钟。生产默认用它，不受 NTP / VM 恢复影响 */
export const realMonotonicNow = (): number => performance.now()

/**
 * 所有「按墙钟绝对时刻计时」的模块共用这一个构造入口。
 *
 * 只有调用方完全没注入 `now`（也就是真的用 Date.now）时才自动挂单调钟；
 * 注入假墙钟的单测保持前跳识别关闭，否则假时钟的一次大跳会被当成校准，
 * 原本「单次大跳 = 时间流逝」的既有语义就被悄悄改掉。
 */
export function createClockDiscipline(args: {
  now?: () => number
  monotonicNow?: () => number
  forwardJumpThresholdMs?: number
}): ClockDiscipline {
  return new ClockDiscipline({
    now: args.now ?? Date.now,
    monotonicNow: args.monotonicNow
      ?? (args.now === undefined ? realMonotonicNow : undefined),
    forwardThresholdMs: args.forwardJumpThresholdMs,
  })
}

export class ClockDiscipline {
  private readonly now: () => number
  private readonly monotonicNow: (() => number) | undefined
  private readonly forwardThresholdMs: number
  private lastWall: number | null = null
  private lastMono: number | null = null

  constructor(args: ClockDisciplineArgs) {
    this.now = args.now
    this.monotonicNow = args.monotonicNow
    this.forwardThresholdMs = args.forwardThresholdMs ?? DEFAULT_FORWARD_THRESHOLD_MS
  }

  /** 是否装了单调源。没装就永远不会报前跳 */
  get armed(): boolean {
    return this.monotonicNow !== undefined
  }

  /** 读一次钟并给出跳变判定。每次扫描调一次 */
  sample(): ClockSample {
    const wall = this.now()
    // 坏时钟读数不能流进期限（否则 NaN 期限会让所有判定失效）
    if (!Number.isFinite(wall)) {
      return { wall: this.lastWall ?? 0, kind: 'none', shift: 0, wallDelta: 0, monoDelta: 0 }
    }
    const mono = this.monotonicNow ? this.monotonicNow() : wall
    if (this.lastWall === null || this.lastMono === null || !Number.isFinite(mono)) {
      this.lastWall = wall
      this.lastMono = mono
      return { wall, kind: 'none', shift: 0, wallDelta: 0, monoDelta: 0 }
    }

    const wallDelta = wall - this.lastWall
    const monoDelta = mono - this.lastMono
    this.lastWall = wall
    this.lastMono = mono

    // 回拨：与既有实现一致，整体平移负数（等价旧代码「减去 lastNow-raw」）
    if (wallDelta < 0) {
      return { wall, kind: 'backward', shift: wallDelta, wallDelta, monoDelta }
    }
    // 前跳：只有装了单调钟才敢判；单调钟自己也倒着走时证据不足，不报
    if (this.monotonicNow && monoDelta >= 0
      && wallDelta > this.forwardThresholdMs
      && monoDelta < wallDelta - this.forwardThresholdMs) {
      return {
        wall, kind: 'forward',
        shift: wallDelta - monoDelta,
        wallDelta, monoDelta,
      }
    }
    return { wall, kind: 'none', shift: 0, wallDelta, monoDelta }
  }

  /** 重新建立基线（例如测试换场景） */
  reset(): void {
    this.lastWall = null
    this.lastMono = null
  }
}
