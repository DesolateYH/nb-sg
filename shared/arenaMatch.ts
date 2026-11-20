/**
 * 竞技场匹配 —— 用积分差衡量「这场公平吗」并挑对手。
 *
 * 纯数据：输入只有积分与候选列表，不碰房间/网络/持久化。真正开房间要新协议，
 * 见 DEFERRED.md。⚠ 容差与质量尺度全部 **demo 自创**。
 */

/** 默认可接受的最大积分差。demo 自创 */
export const MATCH_MAX_GAP = 600

/** 积分差；非有限输入视为无穷大（无法匹配） */
export function matchGap(a: number, b: number): number {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return Infinity
  return Math.abs(a - b)
}

/**
 * 匹配质量 0..1：1 是完全同分，差值到容差处线性衰减到 0。
 * 极端有限差值（相减溢出成 Infinity）也落到 0，不会返回 NaN。
 */
export function matchQuality(a: number, b: number): number {
  const gap = matchGap(a, b)
  if (!Number.isFinite(gap)) return 0
  return Math.max(0, 1 - gap / MATCH_MAX_GAP)
}

/** 这场在容差内公平吗。容差非法或非有限输入返回 false */
export function isFairMatch(a: number, b: number, tolerance = MATCH_MAX_GAP): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false
  if (!Number.isFinite(tolerance) || tolerance < 0) return false
  return Math.abs(a - b) <= tolerance
}

export interface MatchCandidate {
  id: string
  rating: number
}

/**
 * 在候选池里挑积分最接近、且在容差内的一名对手，返回其 id；没有则返回 null。
 * 同差距按 id 字典序取小者，保证确定性。坏候选（非对象/非字符串 id/非有限 rating）
 * 直接跳过。
 */
export function bestOpponent(
  me: number,
  candidates: readonly MatchCandidate[] | null | undefined,
  tolerance = MATCH_MAX_GAP,
): string | null {
  if (!Number.isFinite(me)) return null
  if (!Number.isFinite(tolerance) || tolerance < 0) return null
  if (!Array.isArray(candidates)) return null
  let best: string | null = null
  let bestGap = Infinity
  for (const c of candidates) {
    if (!c || typeof c !== 'object') continue
    if (typeof c.id !== 'string' || !Number.isFinite(c.rating)) continue
    const gap = Math.abs(c.rating - me)
    if (gap > tolerance) continue
    if (gap < bestGap || (gap === bestGap && (best === null || c.id < best))) {
      best = c.id
      bestGap = gap
    }
  }
  return best
}
