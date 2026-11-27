/**
 * 竞技场赛季读数：当前赛季序号与剩余天数。复用 arenaSeason。
 */
import { seasonIndexOf, seasonRemainingMs } from '../arenaSeason'

export function seasonAdvice(ms: unknown) {
  if (typeof ms !== 'number' || !Number.isFinite(ms)) return { index: 0, remainMs: 0, text: '' }
  const index = seasonIndexOf(ms)
  const remainMs = seasonRemainingMs(ms)
  return { index, remainMs, text: `第 ${index + 1} 赛季 · 剩 ${Math.ceil(remainMs / 86400000)} 天` }
}
