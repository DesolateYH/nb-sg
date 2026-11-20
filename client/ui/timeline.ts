import { clamp01, lerp } from './motion'

/**
 * 动画时间轴：多段门控、错峰延迟、淡入淡出、关键帧取值。
 *
 * 纯数据，不碰 DOM / Phaser，可在 node 单测。给「升级横幅先升起、停一下、再淡出」
 * 这类多阶段动效一个统一的时序入口，免得每处各写一套毫秒比较而边界各不相同。
 * 所有时长都是 demo 自创，官方资料站没有这类参数。
 */

export interface TimelineSegment {
  ms: number
}

/** 定位 elapsed 落在哪一段，给出段号、段内耗时与段内进度；总时长末尾夹到 1。 */
export function timelineSegment(
  elapsedMs: number,
  segments: readonly TimelineSegment[],
): { index: number; localMs: number; progress: number; totalMs: number } {
  let total = 0
  for (const s of segments) {
    if (s && Number.isFinite(s.ms) && s.ms > 0) total += s.ms
  }
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0 || total <= 0) {
    return { index: 0, localMs: 0, progress: 0, totalMs: total }
  }
  let cursor = 0
  for (let i = 0; i < segments.length; i++) {
    const ms = segments[i]?.ms
    const dur = Number.isFinite(ms) && ms! > 0 ? ms! : 0
    if (elapsedMs < cursor + dur) {
      return { index: i, localMs: elapsedMs - cursor, progress: dur > 0 ? (elapsedMs - cursor) / dur : 0, totalMs: total }
    }
    cursor += dur
  }
  const last = segments.length - 1
  const lastMs = segments[last]?.ms
  return { index: last, localMs: Number.isFinite(lastMs) && lastMs! > 0 ? lastMs! : 0, progress: 1, totalMs: total }
}

/** 第 index 项的错峰延迟；step 非正/坏输入给 0，maxDelay 可封顶。 */
export function staggerDelay(index: number, stepMs: number, maxDelayMs = Infinity): number {
  if (!Number.isFinite(index) || index < 0 || !Number.isFinite(stepMs) || stepMs < 0) return 0
  const d = index * stepMs
  return Number.isFinite(maxDelayMs) && maxDelayMs >= 0 ? Math.min(d, maxDelayMs) : d
}

/** 单段淡入/保持/淡出的透明度；时间坏输入给 0，淡入淡出时长各占 fadeMs。 */
export function timelineAlpha(
  elapsedMs: number,
  startMs: number,
  endMs: number,
  fadeMs: number,
): number {
  if (!Number.isFinite(elapsedMs) || !Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) {
    return 0
  }
  if (elapsedMs < startMs || elapsedMs >= endMs) return 0
  const half = (endMs - startMs) / 2
  const fade = Number.isFinite(fadeMs) && fadeMs > 0 ? Math.min(fadeMs, half) : 0
  if (fade > 0 && elapsedMs < startMs + fade) return clamp01((elapsedMs - startMs) / fade)
  if (fade > 0 && elapsedMs > endMs - fade) return clamp01((endMs - elapsedMs) / fade)
  return 1
}

/** 按关键帧 [{at,value}] 线性取值，两端夹住；坏输入给 0。 */
export function timelineValue(elapsedMs: number, stops: readonly { at: number; value: number }[]): number {
  if (!Number.isFinite(elapsedMs) || !Array.isArray(stops) || stops.length === 0) return 0
  for (const s of stops) {
    if (!s || !Number.isFinite(s.at) || !Number.isFinite(s.value)) return 0
  }
  if (elapsedMs <= stops[0].at) return stops[0].value
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i]
    const b = stops[i + 1]
    if (elapsedMs >= a.at && elapsedMs <= b.at) {
      const t = b.at > a.at ? (elapsedMs - a.at) / (b.at - a.at) : 0
      return lerp(a.value, b.value, t)
    }
  }
  return stops[stops.length - 1].value
}
