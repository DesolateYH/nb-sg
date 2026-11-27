/**
 * 材料缺口：按配方需求减去背包已有件数，坏条目跳过。
 */
export interface MaterialGap { itemId: string; need: number; have: number }

export function materialAdvice(recipe: unknown, inventory: unknown): MaterialGap[] {
  if (!recipe || typeof recipe !== 'object' || !Array.isArray((recipe as Record<string, unknown>).costs)) return []
  const slots = Array.isArray(inventory) ? inventory : []
  const rows: MaterialGap[] = []
  for (const c of (recipe as Record<string, unknown>).costs as Array<Record<string, unknown>>) {
    if (!c || typeof c.itemId !== 'string') continue
    if (!Number.isSafeInteger(c.count) || (c.count as number) <= 0) continue
    let have = 0
    for (const s of slots) {
      if (!s || typeof s !== 'object') continue
      const o = s as Record<string, unknown>
      if (o.itemId !== c.itemId) continue
      if (Number.isSafeInteger(o.count) && (o.count as number) > 0) have += o.count as number
    }
    const need = (c.count as number) - have
    if (need > 0) rows.push({ itemId: c.itemId, need, have })
  }
  return rows
}
