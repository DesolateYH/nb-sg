/**
 * 重复命中递减（demo 自创）。
 *
 * 站桩对着同一只怪猛刷时，如果每一击收益都相同，最优解永远是原地不动。
 * 这里给「连续命中同一目标」一份递减倍率，鼓励换目标、换招式、走位。
 * 官方没有这类规则，数值全部 demo 自创。
 *
 * 纯数据、不进协议：命中计数由调用方维护。
 */

/** 每多命中一次递减 15%（demo 自创） */
export const REPEAT_STEP = 0.15
/** 递减下限 40%（demo 自创，不会归零） */
export const REPEAT_FLOOR = 0.4

/** 第 n 次命中同一目标的伤害倍率，夹在 40%~100%。脏次数按 1 处理 */
export function repeatMultiplier(hits: number): number {
  return repeatPercent(hits) / 100
}

/** 内部用整数百分比计算，避免 1−0.15×2 的 double 值比 0.7 小一 ULP */
function repeatPercent(hits: number): number {
  const n = Number.isFinite(hits) && hits >= 1 ? Math.floor(hits) : 1
  const pct = 100 - Math.round(REPEAT_STEP * 100) * (n - 1)
  return Math.min(100, Math.max(Math.round(REPEAT_FLOOR * 100), pct))
}

/** 递减后的伤害：先整数相乘再除 100 四舍五入。脏伤害归零 */
export function repeatDamage(damage: number, hits: number): number {
  if (!Number.isFinite(damage) || damage <= 0) return 0
  const out = Math.round((damage * repeatPercent(hits)) / 100)
  return Number.isFinite(out) && out > 0 ? out : 0
}
