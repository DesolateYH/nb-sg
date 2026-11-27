/**
 * 语速曲线 —— 一句话从开头到结尾的快慢分段，纯数据。
 *
 * ⚠ 分段与速度 demo 自创。不进协议存档。
 */
export interface PaceSegment {
  start: number
  speed: number
  label: string
}

export const PACE_CURVE: readonly PaceSegment[] = [
  { start: 0, speed: 1, label: '起头慢' },
  { start: 0.4, speed: 4, label: '中间快' },
  { start: 0.8, speed: 2, label: '收尾缓' },
] as const

const clean = (p: number): number =>
  Number.isFinite(p) && p >= 0 && p <= 1 ? p : 0

const segAt = (p: number): PaceSegment => {
  const v = clean(p)
  let seg = PACE_CURVE[0]
  for (const s of PACE_CURVE) if (v >= s.start) seg = s
  return seg
}

/** 当前速度 */
export function paceAt(progress: number): number {
  return segAt(progress).speed
}

/** 当前速度标签 */
export function paceText(progress: number): string {
  return segAt(progress).label
}

/** 最大速度 */
export function paceMax(): number {
  return Math.max(...PACE_CURVE.map((s) => s.speed))
}

/** 分段数 */
export function paceSegments(): number {
  return PACE_CURVE.length
}

/** 是否处在快速段（速度 >=3） */
export function isFastSegment(progress: number): boolean {
  return segAt(progress).speed >= 3
}
