/**
 * 卖货建议：背包里能卖的东西按总价排序。复用货郎收购价表。
 */
import { BUYBACK } from '../npc'

export interface SellRow { itemId: string; count: number; each: number; total: number }

export function sellPlan(inventory: unknown): SellRow[] {
  if (!Array.isArray(inventory)) return []
  const rows: SellRow[] = []
  for (const e of inventory) {
    if (!e || typeof e !== 'object') continue
    const o = e as Record<string, unknown>
    if (typeof o.itemId !== 'string' || !Object.prototype.hasOwnProperty.call(BUYBACK, o.itemId)) continue
    if (!Number.isSafeInteger(o.count) || (o.count as number) <= 0) continue
    const each = BUYBACK[o.itemId as keyof typeof BUYBACK]
    if (typeof each !== 'number' || !Number.isFinite(each) || each <= 0) continue
    const total = each * (o.count as number)
    // 五铢按安全整数口径：总价丢精度就丢这一行。
    if (!Number.isSafeInteger(total)) continue
    rows.push({ itemId: o.itemId, count: o.count as number, each, total })
  }
  rows.sort((a, b) => b.total - a.total || a.itemId.localeCompare(b.itemId))
  return rows.slice(0, 100)
}

export function sellPlanText(inventory: unknown): string {
  const rows = sellPlan(inventory)
  return rows.length ? `可卖 ${rows.length} 种，最高 ${rows[0].total} 五铢` : '没有可卖的东西'
}
