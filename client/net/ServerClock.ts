import { TICK_DT } from '../../shared/constants'

/**
 * 服务器时间轴到本地时钟的映射。
 *
 * 为什么需要它：插值缓冲原来用**到达时刻**（`performance.now()`）给快照打时间戳。
 * 主线程一卡（GC、一次长帧、一批 Text 创建），或者链路一堵（线上那台的上行只有
 * ~78 KB/s，快照会排队），积压的几条 WS 消息就会在同一个宏任务里连续派发 ——
 * 到达时刻几乎相同，于是三帧 150ms 的运动被压进 1ms 的时间轴，插值算出来的
 * 速度爆掉，画面上就是瞬移。
 *
 * 快照里的 `tick` 是均匀的：tick 号差 1 就是 TICK_DT，与到达时刻无关。
 * 所以时间戳一律用 `tick × TICK_DT`，而采样时钟要换到同一条轴上 ——
 * 这个类负责那次换算。
 *
 * 做法：记下每次到达的 `offset = tick 对应的时刻 − 到达时的本地时刻`，
 * 取最近 WINDOW_MS 内的**最大值**。取最大等于挑「延迟最低的那个样本」——
 * 网络抖动只会让包更晚到、不会更早。窗口滑出即失效，所以不需要衰减常数，
 * 也不会被一个偶然的早到包永久带偏（EMA 就得为此多调一个参数）。
 */
const WINDOW_MS = 2000

interface Sample {
  /** 本地收到这一帧的时刻 */
  at: number
  /** 该帧的 tick 折算出的服务器时刻 − at */
  offset: number
}

export class ServerClock {
  private samples: Sample[] = []
  /** 当前采用的 offset。没有样本时为 null —— 调用方据此退化成「用最新一帧」 */
  private best: number | null = null
  /** 样本集合变过才需要重新求最优；now() 每帧都调，没变就直接用缓存 */
  private bestDirty = false

  /** tick 号折算成服务器时间轴上的毫秒。插值缓冲的时间戳就用它 */
  static timeOf(tick: number): number {
    return tick * TICK_DT * 1000
  }

  get ready(): boolean {
    return this.best !== null
  }

  get sampleCount(): number {
    return this.samples.length
  }

  clear(): void {
    this.samples = []
    this.best = null
    this.bestDirty = false
  }

  /** 收到一帧快照。`localNow` 由调用方传（便于测试），一般是 performance.now() */
  push(tick: number, localNow: number): void {
    // 非有限入参直接丢掉：一条 NaN 样本会把 best 变成 -Infinity，
    // 之后 now() 一直返回非有限值，插值采样点就成了 NaN。
    if (!Number.isFinite(tick) || !Number.isFinite(localNow)) return
    this.samples.push({ at: localNow, offset: ServerClock.timeOf(tick) - localNow })
    this.bestDirty = true
    this.prune(localNow)
  }

  /**
   * 当前的服务器时刻估计。没有样本时返回 null。
   *
   * **每次取值都要先按 localNow 剪一遍窗口**：两秒没收到包（切标签页、断线重连）
   * 时那些旧样本已经不能代表现在的延迟了，留着会让采样点停在过去。
   */
  now(localNow: number): number | null {
    if (!Number.isFinite(localNow)) return null
    this.prune(localNow)
    return this.best === null ? null : localNow + this.best
  }

  private prune(localNow: number): void {
    const cutoff = localNow - WINDOW_MS
    // 窗口内的样本很少（两秒 × 20Hz = 40 条），直接过滤比维护双端队列清楚
    // 不能只看 samples[0]：push 的 localNow 未必单调（页面恢复、注入时钟、
    // 主线程把自己的时间戳拨回），最早的那条可能不在数组头部。漏掉它就会
    // 把一个两秒前的延迟偏移留在 best 里，采样点停在过去。
    if (this.samples.length > 0 && this.samples.some((s) => s.at < cutoff)) {
      this.samples = this.samples.filter((s) => s.at >= cutoff)
      this.bestDirty = true
    }
    if (this.samples.length === 0) {
      this.best = null
      this.bestDirty = false
      return
    }
    // 样本没变时缓存仍然有效：now() 每帧都调，没新包就没必要重扫窗口。
    if (!this.bestDirty) return
    const best = this.samples.reduce((m, s) => (s.offset > m ? s.offset : m), -Infinity)
    // 全是非有限 offset 时当作没有样本，而不是把 -Infinity 当成估计值
    this.best = Number.isFinite(best) ? best : null
    this.bestDirty = false
  }
}
