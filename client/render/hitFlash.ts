/**
 * 受击闪白。纯函数 + 一个按 id 记待领事件的小缓冲，node 可单测。
 *
 * 屏幕上外的实体也会挨打。旧代码在视图不存在时直接丢掉闪白，
 * 等它滚动进视野已经过期；这里先按 id 记下来，视图建出来时再领走。
 *
 * FLASH_MS 是 demo 自创的表现时长，与服务端伤害 / 无敌帧无关。
 */
export const FLASH_MS = 110

export function flashAmount(until: number, now: number): number {
  if (!Number.isFinite(until) || !Number.isFinite(now) || now >= until) return 0
  return Math.min(1, (until - now) / FLASH_MS)
}

export class FlashBuffer {
  private pending = new Map<string, number>()

  mark(id: string, now: number): void {
    if (!Number.isFinite(now)) return
    this.pending.set(id, now + FLASH_MS)
  }

  /** 取出并清除该 id 的待领闪白；没有或已过期返回 0 */
  consume(id: string, now: number): number {
    const until = this.pending.get(id)
    this.pending.delete(id)
    if (until === undefined || !Number.isFinite(now)) return 0
    return now < until ? until : 0
  }

  clear(): void {
    this.pending.clear()
  }
}
