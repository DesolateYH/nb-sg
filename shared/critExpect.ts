/**
 * 暴击期望说明（纯派生）。
 *
 * 把暴击率与暴击倍率折成一个「平均下来伤害乘多少」的数，供技能页一行说明。
 * 公式：期望倍率 = 1 + 暴击率 × (暴击倍率 − 1)。暴击率夹到 [0, 1]，
 * 非有限值按 0。这里只做展示，实际暴击判定仍在 shared/crit.ts。
 */

const pctText = (r: number): string => `${Math.round(r * 100)}%`

/** 「期望伤害 ×X（暴击率 Y%，暴击倍率 Z）」。暴击倍率非有限时按 1 算 */
export function critExpectLine(rate: number, mult: number): string {
  const r = Number.isFinite(rate) ? Math.min(1, Math.max(0, rate)) : 0
  const m = Number.isFinite(mult) && mult >= 1 ? mult : 1
  const expect = Math.round((1 + r * (m - 1)) * 100) / 100
  return `期望伤害 ×${expect}（暴击率 ${pctText(r)}，暴击倍率 ${m}）`
}
