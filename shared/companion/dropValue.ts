/**
 * 掉落期望价值：按每样掉落的概率 × 回收价 × 平均件数累加。坏条目跳过。
 */
import { MOBS } from '../mobs'
import { BUYBACK } from '../npc'

export function dropValue(type: unknown): number {
  if (typeof type !== 'string' || !Object.prototype.hasOwnProperty.call(MOBS, type)) return 0
  const m = MOBS[type as keyof typeof MOBS]
  if (!m || !Array.isArray(m.drops)) return 0
  let total = 0
  for (const d of m.drops) {
    if (!d || typeof d.itemId !== 'string' || !Object.prototype.hasOwnProperty.call(BUYBACK, d.itemId)) continue
    const price = BUYBACK[d.itemId as keyof typeof BUYBACK]
    if (typeof price !== 'number' || !Number.isFinite(price)) continue
    if (!Number.isFinite(d.chance) || d.chance <= 0) continue
    const min = Number.isSafeInteger(d.min) && (d.min as number) > 0 ? (d.min as number) : 1
    const max = Number.isSafeInteger(d.max) && (d.max as number) >= min ? (d.max as number) : min
    total += price * d.chance * ((min + max) / 2)
  }
  return Number.isFinite(total) && total > 0 ? Math.round(total * 100) / 100 : 0
}

export function dropValueText(type: unknown): string {
  return `平均每只约 ${dropValue(type)} 五铢`
}
