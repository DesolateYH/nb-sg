/**
 * 同部位装备对比：等级权重 + 属性加成，复用 equipOf 的权威数据。
 */
import { equipOf } from '../equip'
import type { ItemId } from '../types'

function score(v: unknown): number {
  if (typeof v !== 'string') return 0
  const d = equipOf(v as ItemId)
  if (!d) return 0
  const b = d.bonus
  return d.level * 10 + ((b.wuli ?? 0) + (b.zhili ?? 0) + (b.tizhi ?? 0) + (b.minjie ?? 0)) * 2
}

export function equipCompare(a: unknown, b: unknown): { a: number; b: number; winner: string } {
  const sa = score(a), sb = score(b)
  return { a: sa, b: sb, winner: sa > sb ? 'a' : sb > sa ? 'b' : '平' }
}
