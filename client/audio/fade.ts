/**
 * 淡入淡出曲线。**demo 自创**：音量突变在耳朵里是一声「啪」，天气切换、
 * 战斗 ducking、静音都要走一条平滑曲线。这里只算 0..1 的进度，不碰
 * Web Audio 的 AudioParam —— 曲线形状能对数值断言，听感则只能靠耳朵。
 *
 * 时长与参数全无官方出处，是照市面游戏的通用做法拍的。
 */
export type FadeKind = 'linear' | 'ease-in' | 'ease-out' | 'smooth'

/**
 * 从 elapsed / duration 算出归一化进度 0..1。
 *
 * 坏输入的退化值有意为之：
 *  - elapsed 非有限：+Inf 当走完（1），其余当还没开始（0）；
 *  - duration 非有限或非正：当瞬时完成（1），避免除以 0 产出 NaN/Infinity。
 */
export function fadeCurve(elapsed: number, duration: number, kind: FadeKind): number {
  if (!Number.isFinite(elapsed)) return elapsed > 0 ? 1 : 0
  if (!Number.isFinite(duration) || duration <= 0) return 1
  const t = Math.max(0, Math.min(1, elapsed / duration))
  switch (kind) {
    case 'ease-in': return t * t
    case 'ease-out': return 1 - (1 - t) * (1 - t)
    case 'smooth': return t * t * (3 - 2 * t)
    case 'linear':
    default: return t
  }
}

/**
 * 动态混音：战斗越激烈，环境音让得越多（ducking）。
 *
 * floor 是地板 —— 即使满战斗也保留一点环境底噪，完全静音反而会让
 * 「打完这一波」失去背景参照。三者都先夹到 0..1，坏值各自退化成
 * 安全值（环境音 0 = 不响，战斗 0 = 不让位，地板 0 = 压到静音）。
 */
export function duckGain(ambient: number, combat: number, floor: number): number {
  const a = Number.isFinite(ambient) ? Math.max(0, Math.min(1, ambient)) : 0
  const c = Number.isFinite(combat) ? Math.max(0, Math.min(1, combat)) : 0
  const f = Number.isFinite(floor) ? Math.max(0, Math.min(1, floor)) : 0
  const result = a * (1 - c * (1 - f))
  return Number.isFinite(result) ? Math.max(0, Math.min(1, result)) : 0
}
