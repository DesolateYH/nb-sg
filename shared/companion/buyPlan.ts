/**
 * 采购建议：一张配方还缺几件、按货郎售价要花多少。
 */
import { STOCK } from '../npc'

export interface BuyRow { itemId: string; need: number; cost: number }

export function buyPlan(recipe: unknown, owned: unknown): BuyRow[] {
  if (!recipe || typeof recipe !== 'object' || !Array.isArray((recipe as Record<string, unknown>).costs)) return []
  const have = owned && typeof owned === 'object' ? owned as Record<string, unknown> : {}
  const rows: BuyRow[] = []
  for (const c of (recipe as Record<string, unknown>).costs as Array<Record<string, unknown>>) {
    if (!c || typeof c.itemId !== 'string' || !Object.prototype.hasOwnProperty.call(STOCK, c.itemId)) continue
    if (!Number.isSafeInteger(c.count) || (c.count as number) <= 0) continue
    const h = have[c.itemId]
    const ownedCount = Number.isSafeInteger(h) && (h as number) > 0 ? (h as number) : 0
    const need = (c.count as number) - ownedCount
    if (need <= 0) continue
    const price = STOCK[c.itemId as keyof typeof STOCK]
    if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) continue
    const cost = need * price
    // 五铢按安全整数口径：乘积丢精度就丢这一行，别把错的报价给玩家。
    if (!Number.isSafeInteger(cost)) continue
    rows.push({ itemId: c.itemId, need, cost })
  }
  rows.sort((a, b) => b.cost - a.cost || a.itemId.localeCompare(b.itemId))
  return rows
}

export function buyPlanText(recipe: unknown, owned: unknown): string {
  const rows = buyPlan(recipe, owned)
  const cost = rows.reduce((a, r) => a + r.cost, 0)
  // 每行安全不代表合计安全：全部丢弃或展示 0，不显示丢精度的总数。
  const shown = Number.isSafeInteger(cost) ? cost : 0
  return rows.length ? `还需 ${rows.length} 种材料，共 ${shown} 五铢` : '材料已齐'
}
