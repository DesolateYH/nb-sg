/**
 * 悬赏性价比：每完成一个单位能拿到的（五铢 + 经验折算）。
 */
export function bountyProfit(def: unknown): number {
  if (!def || typeof def !== 'object') return 0
  const o = def as Record<string, unknown>
  if (!Number.isFinite(o.wuzhu as number) || !Number.isFinite(o.exp as number)) return 0
  if (!Number.isSafeInteger(o.need) || (o.need as number) <= 0) return 0
  const v = ((o.wuzhu as number) + (o.exp as number) / 10) / (o.need as number)
  return Number.isFinite(v) && v > 0 ? v : 0
}

export function bountyProfitText(def: unknown): string {
  return `每单位约 ${bountyProfit(def)} 收益`
}
