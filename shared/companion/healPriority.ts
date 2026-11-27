/**
 * 治疗目标裁决：把候选交给 healPick 的四级比较，坏输入返回 null。
 */
import { bestHealPick, type HealPickRank } from '../healPick'

export function healPriority(ranks: unknown): string | null {
  if (!Array.isArray(ranks)) return null
  return bestHealPick(ranks as HealPickRank[])
}
