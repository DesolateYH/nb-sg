/**
 * 技能冷却读数（纯派生）。
 *
 * 冷却条与文字读数共用一套判定：剩余时间 ≤ 0 或非法（NaN、无穷）都算就绪，
 * 不让一个坏值把技能栏卡在「还剩 NaN 秒」上。冷却秒数本身来自
 * shared/classes.ts 的 MoveDef.cd，这里不另存。
 */

/** 冷却文字：就绪，或「还剩 X.X 秒」（一位小数） */
export function cdReadyLabel(remaining: number): string {
  if (!Number.isFinite(remaining) || remaining <= 0) return '就绪'
  return `还剩 ${(Math.round(remaining * 10) / 10).toFixed(1)} 秒`
}

/** 已恢复比例，1 = 就绪、0 = 刚出招。冷却非正或剩余非法时按就绪处理 */
export function cdFractionOf(remaining: number, cd: number): number {
  if (!Number.isFinite(remaining) || remaining <= 0) return 1
  if (!Number.isFinite(cd) || cd <= 0) return 1
  const f = 1 - remaining / cd
  return Math.min(1, Math.max(0, f))
}
