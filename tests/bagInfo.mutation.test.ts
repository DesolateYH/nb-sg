import { describe, expect, it } from 'vitest'
import { ITEMS } from '../shared/items'
import type { InventorySlot } from '../shared/types'
import { slotHealthOf } from '../client/ui/bagInfo'

const anyItem = Object.keys(ITEMS)[0]!

describe('slotHealthOf — 变异硬化（件数 0 与负数的界线）', () => {
  it('件数恰为 0 的认识物品是正常格（负数才算坏件数），不误报为坏数据', () => {
    expect(slotHealthOf({ itemId: anyItem, count: 0 } as InventorySlot)).toBe('ok')
  })
})
