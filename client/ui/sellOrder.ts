/**
 * 货郎「他收」那一半的行序：**纯函数**，不进协议。文案 demo 自创。
 *
 * 原来按背包格位顺序列出，哪件最值钱要逐行读完才知道。这里改成按单件收购价
 * 从高到低排；价钱相同时保持格位原来的先后。
 *
 * 返回的是**背包下标**而不是重排后的新数组：卖出按钮的 data-sell 必须仍指向
 * 背包里的真格子，调用方照下标取原格即可。收购表里没有的物品不进列表；
 * 查表一律 hasOwnProperty 守门，原型链键（toString 等）不算收购价。
 */
import { BUYBACK } from '../../shared/npc'
import type { InventorySlot } from '../../shared/types'

function priceOf(s: InventorySlot | null | undefined): number {
  if (!s || typeof s.itemId !== 'string') return 0
  if (!Object.prototype.hasOwnProperty.call(BUYBACK, s.itemId)) return 0
  const p = BUYBACK[s.itemId as keyof typeof BUYBACK]
  return typeof p === 'number' && Number.isFinite(p) && p > 0 ? p : 0
}

export function sellRowOrder(inv: readonly InventorySlot[] | null | undefined): number[] {
  if (!Array.isArray(inv)) return []
  const idx: number[] = []
  inv.forEach((s, i) => {
    if (priceOf(s) > 0) idx.push(i)
  })
  return idx.sort((a, b) => priceOf(inv[b]) - priceOf(inv[a]) || a - b)
}
