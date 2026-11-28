/**
 * 传闻时机 —— 一条消息什么时候开始流传、传多久，纯数据。
 *
 * ⚠ 时刻与时长 demo 自创。不进协议存档。
 */
export interface Timing {
  start: number
  span: number
}

export const TIMINGS: Record<string, Timing> = {
  '旧道': { start: 0, span: 5000 },
  '残玉': { start: 2000, span: 8000 },
  '守字碑': { start: 6000, span: 6000 },
}

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(TIMINGS, v)
const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : -1

/** 时机（副本），未知给 null */
export function timingOf(id: unknown): Timing | null {
  return has(id) ? { ...TIMINGS[id] } : null
}

/** 全部有时刻的传闻 */
export function timingRumors(): string[] {
  return Object.keys(TIMINGS)
}

/** 此刻是否在流传窗口内 */
export function isActiveAt(id: unknown, tick: number): boolean {
  const t = timingOf(id)
  if (!t) return false
  const now = clean(tick)
  return now >= 0 && now >= t.start && now < t.start + t.span
}

/** 一行可读，未知给空串 */
export function timingLine(id: unknown): string {
  const t = timingOf(id)
  return t ? `${id}：第 ${t.start} tick 起，流传 ${t.span} tick` : ''
}
