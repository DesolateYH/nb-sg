/**
 * 伤害浮动区间说明（纯派生）。
 *
 * 把 shared/damageVariance.ts 的默认浮动区间写成一行「伤害区间 下限–上限」，
 * 供技能页或命中提示使用。基准伤害非法或区间上限为 0 时返回空串，不写一个没有意义的区间。
 */
import { damageRange } from './damageVariance'

/** 基准伤害的浮动区间说明，如「伤害区间 90–110」。非法基准返回空串 */
export function damageRangeLine(base: number): string {
  const r = damageRange(base)
  if (r.max <= 0) return ''
  return `伤害区间 ${r.min}–${r.max}`
}
