/**
 * 掉落表解读：每样掉落的概率与期望回收价值。坏条目跳过。
 */
import { MOBS } from '../mobs'
import { BUYBACK } from '../npc'

export interface DropRow { item: string; chance: number; value: number }

export function dropTableAdvice(type: unknown): DropRow[] {
  if (typeof type !== 'string' || !Object.prototype.hasOwnProperty.call(MOBS, type)) return []
  const m = MOBS[type as keyof typeof MOBS]
  if (!m || !Array.isArray(m.drops)) return []
  const rows: DropRow[] = []
  for (const d of m.drops) {
    if (!d || typeof d.itemId !== 'string' || !Number.isFinite(d.chance)) continue
    const price = Object.prototype.hasOwnProperty.call(BUYBACK, d.itemId)
      ? BUYBACK[d.itemId as keyof typeof BUYBACK] : 0
    const value = (typeof price === 'number' && Number.isFinite(price) ? price : 0) * d.chance
    rows.push({ item: d.itemId, chance: d.chance, value })
  }
  return rows
}
