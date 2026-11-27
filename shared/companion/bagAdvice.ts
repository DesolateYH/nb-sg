/**
 * 背包分区读数：复用 bagGuide 的种类计数，坏槽位不占格。
 */
import { inventoryKindCounts, bagFullText } from '../bagGuide'

export function bagAdvice(inventory: unknown) {
  const counts = inventoryKindCounts(inventory)
  const used = Object.values(counts).reduce((a, b) => a + b, 0)
  return { counts, used, text: bagFullText(used) }
}
