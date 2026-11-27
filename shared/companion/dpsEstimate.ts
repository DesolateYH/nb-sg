/**
 * 每秒伤害估算：伤害基数 ÷ 出招间隔。坏输入退 0；⚠ 文案 demo 自创。
 */
export function dpsEstimate(power: unknown, cd: unknown): number {
  if (typeof power !== 'number' || !Number.isFinite(power) || power <= 0) return 0
  if (typeof cd !== 'number' || !Number.isFinite(cd) || cd <= 0) return 0
  const v = power / cd
  return Number.isFinite(v) ? Math.min(1e6, v) : 0
}

export function dpsText(power: unknown, cd: unknown): string {
  const v = dpsEstimate(power, cd)
  return v > 0 ? `每秒约 ${Math.round(v)} 点伤害` : '暂无有效输出'
}
