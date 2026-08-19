import { INVENTORY_SLOTS } from '../shared/constants'
import { ITEMS } from '../shared/items'
import type { ItemId, PlayerState } from '../shared/types'

export function countOf(p: PlayerState, itemId: ItemId): number {
  let n = 0
  for (const s of p.inventory) if (s.itemId === itemId) n += s.count
  return n
}

/**
 * 往背包塞东西。返回 false 表示背包满、没塞进去。
 * 五铢是货币，不占格子。
 */
export function addItem(p: PlayerState, itemId: ItemId, count: number): boolean {
  if (itemId === 'wuzhu') {
    p.wuzhu += count
    return true
  }

  if (ITEMS[itemId].stackable) {
    const slot = p.inventory.find((s) => s.itemId === itemId)
    if (slot) {
      slot.count += count
      return true
    }
  }

  if (p.inventory.length >= INVENTORY_SLOTS) return false
  p.inventory.push({ itemId, count })
  return true
}

/** 从指定格子扣掉 n 个，格子空了就移除。返回是否扣成功 */
export function consumeSlot(p: PlayerState, slot: number, n = 1): boolean {
  const s = p.inventory[slot]
  if (!s || s.count < n) return false
  s.count -= n
  if (s.count === 0) p.inventory.splice(slot, 1)
  return true
}
