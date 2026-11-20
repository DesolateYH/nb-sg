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
