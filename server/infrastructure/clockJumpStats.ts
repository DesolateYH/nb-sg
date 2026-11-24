/**
 * 时钟跳变台账 —— 把 ConnectionWatch 悄悄平移掉的期限记成可观测的数字。
 *
 * 为什么不只在日志里打一行：期限平移是「什么都没发生」式的修复，运维看不到
 * 任何异常，也就不知道这台 VM 刚刚恢复过、NTP 刚刚跳过。台账给出一个可读的
 * 汇总文案，供健康检查 / 运维面板读；它不改任何判定，只是记账。
 *
 * 缓冲有界：长时间运行的进程不能因为偶发跳变让事件数组无界增长。
 */
import type { ClockSample } from './clockDiscipline'

export interface ClockJumpEvent {
  kind: 'forward' | 'backward'
  /** 期限平移量：正为前跳，负为回拨 */
  shift: number
  /** 判定时的墙钟读数 */
  wall: number
}

export class ClockJumpJournal {
  private readonly maxEvents: number
  private readonly events: ClockJumpEvent[] = []
  private forwards = 0
  private backwards = 0
  private total = 0

  constructor(maxEvents = 20) {
    this.maxEvents = Number.isFinite(maxEvents) && maxEvents > 0
      ? Math.floor(maxEvents) : 20
  }

  /** 喂一条时钟采样；普通采样（kind='none'）不入账 */
  note(sample: ClockSample): void {
    if (sample.kind === 'none') return
    this.events.push({ kind: sample.kind, shift: sample.shift, wall: sample.wall })
    if (this.events.length > this.maxEvents) {
      this.events.splice(0, this.events.length - this.maxEvents)
    }
    if (sample.kind === 'forward') this.forwards++
    else this.backwards++
    this.total += sample.shift
  }

  /** 最近若干条事件的副本。返回副本，避免调用方改动内部台账 */
  rows(): ClockJumpEvent[] {
    return [...this.events]
  }

  get forwardCount(): number { return this.forwards }
  get backwardCount(): number { return this.backwards }
  get totalShiftMs(): number { return this.total }

  /** 运维可读的一行汇总；平移量按秒展示，保留一位小数 */
  summaryText(): string {
    return `时钟守门：前跳 ${this.forwards} 次 / 回拨 ${this.backwards} 次 / 累计平移 ${(this.total / 1000).toFixed(1)}s`
  }

  reset(): void {
    this.events.length = 0
    this.forwards = 0
    this.backwards = 0
    this.total = 0
  }
}
