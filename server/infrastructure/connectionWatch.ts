import {
  JOIN_DEADLINE_MS, PING_INTERVAL_MS, PONG_TIMEOUT_MS,
  SEND_BUFFER_MAX_BYTES, SLOW_CONNECTION_GRACE_MS,
} from '../../shared/constants'
import { createClockDiscipline, type ClockDiscipline } from './clockDiscipline'

/**
 * 连接的三条期限：入场、失活、慢连接。
 *
 * **只管计时，不认识房间也不认识协议。** 要发一句可读的话时回调上层
 * （`onExpire`），要释放的资源由上层原有的 `close` 回调去释放 —— 这一条让
 * 「怎么算失活」与「失活之后谁被移出房间」互不牵扯，也让这个类能用一个假
 * 时钟 + 假 socket 直接测。
 *
 * 为什么不挂在游戏 tick 上：tick 是 20Hz 的世界推进，探活跟着它走等于每秒
 * 给每个人发 20 次 ping；而且 ws 的 `pong` 是**连接级**事件 —— 还没入场的
 * 连接压根没有玩家，正在被移除的玩家可能还有一条连接，两边不是一一对应。
 */

/** WebSocket 的四个 readyState。这里只关心「还开着吗」 */
const OPEN = 1
const CLOSING = 2
const CLOSED = 3

/** 这个类用得上的那几个面。单测喂一个假的进来，不连真网络 */
export interface WatchedSocket {
  readonly readyState: number
  /** 还没写出去的字节。ws 的定义 = socket 写缓冲 + 还没压完的队列 */
  readonly bufferedAmount: number
  ping(): void
  close(): void
  terminate(): void
}

/** 期限到了。'join' = 入场期限，'slow' = 发送缓冲持续超上限 */
export type ExpireReason = 'join' | 'slow'

export interface WatchHooks {
  /**
   * 判定成立，连接马上会被关。上层在这里回一条可读的 `error`（慢连接那条
   * 是 `SLOW_CONNECTION`，客户端据此走有限重连）。失活不走这个回调 ——
   * 对面已经不回话了，再发什么都到不了。
   */
  onExpire(reason: ExpireReason): void
}

interface Entry {
  ws: WatchedSocket
  hooks: WatchHooks
  openedAt: number
  joined: boolean
  lastPingAt: number
  /** 最近一次收到 pong（或刚建连）的时刻 */
  lastPongAt: number
  /** 发送缓冲从什么时候起一直在上限之上；没超是 null */
  overSince: number | null
  /** 已经 close 过了，到这个时刻还没真的关掉就 terminate。没在关是 null */
  killAt: number | null
}

export interface ConnectionWatchArgs {
  pingIntervalMs?: number
  pongTimeoutMs?: number
  joinDeadlineMs?: number
  sendBufferMax?: number
  slowGraceMs?: number
  /**
   * `close()` 之后等多久就强关。
   *
   * 非要有这一条，是因为 `close()` 只是把关闭帧**排进同一条已经堵住的队列**
   * ——对慢连接来说那条队列正是问题本身。ws 自己的兜底是 30 秒
   * （closeTimeout），而这 30 秒里这条连接还占着房间名额和那个 token，
   * 玩家重连过来只会收到 `ALREADY_JOINED`。给一个扫描周期让关闭帧有机会
   * 发出去，然后不再等。
   */
  closeGraceMs?: number
  /** 取当前时刻（毫秒）。单测注入假时钟 */
  now?: () => number
  /**
   * 单调时钟（毫秒），用来识别墙钟前跳（NTP 校准 / VM 恢复）。
   * 缺省关闭 —— 只喂 now() 的既有调用行为逐字不变。
   */
  monotonicNow?: () => number
  /** 前跳阈值，默认 2s；只有墙钟比单调钟多走超过它才算跳变 */
  forwardJumpThresholdMs?: number
  /**
   * 检测到跳变时回调上层记账（例如 ClockJumpJournal）。缺省 no-op —— 不改变
   * 任何期限判定，只是把「悄悄平移了多少」变成可观测的量。
   */
  onClockJump?: (event: {
    kind: 'forward' | 'backward'; shift: number; wall: number
  }) => void
}

export class ConnectionWatch {
  private readonly pingIntervalMs: number
  private readonly pongTimeoutMs: number
  private readonly joinDeadlineMs: number
  private readonly sendBufferMax: number
  private readonly slowGraceMs: number
  private readonly closeGraceMs: number
  private readonly now: () => number
  /** 墙钟跳变识别：回拨照旧平移，前跳靠单调钟佐证 */
  private readonly clock: ClockDiscipline
  private readonly onClockJump: ConnectionWatchArgs['onClockJump']
  private readonly entries = new Map<WatchedSocket, Entry>()

  constructor(args: ConnectionWatchArgs = {}) {
    this.pingIntervalMs = args.pingIntervalMs ?? PING_INTERVAL_MS
    this.pongTimeoutMs = args.pongTimeoutMs ?? PONG_TIMEOUT_MS
    this.joinDeadlineMs = args.joinDeadlineMs ?? JOIN_DEADLINE_MS
    this.sendBufferMax = args.sendBufferMax ?? SEND_BUFFER_MAX_BYTES
    this.slowGraceMs = args.slowGraceMs ?? SLOW_CONNECTION_GRACE_MS
    this.closeGraceMs = args.closeGraceMs ?? 1_000
    this.now = args.now ?? Date.now
    this.onClockJump = args.onClockJump
    this.clock = createClockDiscipline({
      // 传原始 args.now：工厂靠它是否缺省来决定要不要自动挂单调钟
      now: args.now,
      monotonicNow: args.monotonicNow,
      forwardJumpThresholdMs: args.forwardJumpThresholdMs,
    })
  }

  /** 是否挂了单调钟（前跳识别是否生效）。给运维与测试一个可观测面 */
  get clockArmed(): boolean {
    return this.clock.armed
  }

  /**
   * 取当前时刻，并消化墙钟跳变。
   *
   * 期限都存成绝对时刻。回拨后 `t - openedAt` 变负数；前跳后它变成一大截
   * （NTP 校准 / VM 恢复 +1 天），两种都会让所有期限同时到点，一次踢光所有
   * 连接 —— 包括正在玩的。前跳还更隐蔽：连接不是说句话就能自证清白，墙钟
   * 单点读数与「事件循环真的卡了一天」无法区分，所以由 ClockDiscipline 拿
   * 单调钟佐证。判定出跳变后按跳变量整体平移所有已存期限：已经等过的等待
   * 保住，之后照常推进。和 AttemptLimiter.take 里 `dt = max(0, t - at)`
   * 是同一条规矩：时间可以跳，已经等过的时间不能跳。
   */
  private stamp(): number {
    const sample = this.clock.sample()
    if (sample.kind !== 'none') {
      // 记账是旁路：日志 / 指标钩子抛错绝不能挡住后面的期限平移，否则一次
      // 跳变会因记账故障变成「期限没平移 + 异常冒到 setInterval」，把连接全踢掉。
      try {
        this.onClockJump?.({ kind: sample.kind, shift: sample.shift, wall: sample.wall })
      } catch {
        // 故意吞掉：可观测性失败不影响连接生命周期
      }
    }
    if (sample.shift !== 0) {
      for (const e of this.entries.values()) {
        e.openedAt += sample.shift
        e.lastPingAt += sample.shift
        e.lastPongAt += sample.shift
        if (e.overSince !== null) e.overSince += sample.shift
        if (e.killAt !== null) e.killAt += sample.shift
      }
    }
    return sample.wall
  }

  add(ws: WatchedSocket, hooks: WatchHooks): void {
    const existing = this.entries.get(ws)
    if (existing) {
      // 同一条连接重复登记只换回调，**不清零生命周期状态**：
      // 把 joined 抹掉的话，一个正在玩的人会在入场期限到点时被当成
      // 「连上来什么都没说」的连接关掉
      existing.hooks = hooks
      return
    }
    const t = this.stamp()
    this.entries.set(ws, {
      ws, hooks, openedAt: t, joined: false,
      // 建连那一刻当作刚回过 pong：第一次 ping 要等一个间隔之后才发，
      // 从 0 起算的话每条新连接一上来就先挨一次 ping
      lastPingAt: t, lastPongAt: t,
      overSince: null, killAt: null,
    })
  }

  /** 收到 pong。上层在 `ws.on('pong')` 里调 */
  markAlive(ws: WatchedSocket): void {
    const e = this.entries.get(ws)
    if (e) e.lastPongAt = this.stamp()
  }

  /** 入场成功。之后不再看入场期限 */
  markJoined(ws: WatchedSocket): void {
    const e = this.entries.get(ws)
    if (e) e.joined = true
  }

  /** 连接关了，别再扫它。上层在 `ws.on('close')` 里调 */
  drop(ws: WatchedSocket): void {
    this.entries.delete(ws)
  }

  get size(): number {
    return this.entries.size
  }

  /**
   * 扫一遍。顺序有讲究：
   * 已经在关的先了结（别再给它发 ping），失活比心跳先判（不然刚发出去的
   * ping 会把 lastPingAt 推后、看起来像是刚联系过），慢连接最后判
   * （它是唯一一条还想跟对面说句话的）。
   */
  sweep(): void {
    const t = this.stamp()
    for (const e of [...this.entries.values()]) {
      if (e.ws.readyState === CLOSED) {
        this.entries.delete(e.ws)
        continue
      }
      // 协议拒绝、限流等上层 close 也必须走同一条短期限。已入场的连接
      // 没有入场期限兜底，继续回 pong 的对端甚至能一直拖住关闭握手。
      if (e.ws.readyState === CLOSING) e.killAt ??= t + this.closeGraceMs
      if (e.killAt !== null) {
        if (t >= e.killAt) {
          e.ws.terminate()
          this.entries.delete(e.ws)
        }
        continue
      }
      if (t - e.lastPongAt >= this.pongTimeoutMs) {
        // 失活走 terminate 而不是 close：对面已经不回话了，close 要等一个
        // 永远不会来的关闭帧，那条连接会在表里再挂 30 秒
        e.ws.terminate()
        this.entries.delete(e.ws)
        continue
      }
      if (!e.joined && t - e.openedAt >= this.joinDeadlineMs) {
        this.expire(e, 'join', t)
        continue
      }
      if (t - e.lastPingAt >= this.pingIntervalMs) {
        e.lastPingAt = t
        if (e.ws.readyState === OPEN) e.ws.ping()
      }
      if (e.ws.bufferedAmount > this.sendBufferMax) {
        e.overSince ??= t
        if (t - e.overSince >= this.slowGraceMs) this.expire(e, 'slow', t)
      } else {
        // 掉回上限之下就重新计时。**必须清掉**，否则一条偶尔冒尖的连接
        // 攒够时间之后会被当成一直在堵
        e.overSince = null
      }
    }
  }

  private expire(e: Entry, reason: ExpireReason, t: number): void {
    e.hooks.onExpire(reason)
    e.ws.close()
    e.killAt = t + this.closeGraceMs
  }
}
