import { describe, it, expect } from 'vitest'
import { inventorySummary } from '../client/ui/bagInfo'
import { INVENTORY_SLOTS } from '../shared/constants'
import type { InventorySlot, ItemId } from '../shared/types'

const slot = (itemId: ItemId, count = 1): InventorySlot => ({ itemId, count })

describe('inventorySummary', () => {
  it('分类计数与占用取自背包本身，不另存一份状态', () => {
    const s = inventorySummary([
      slot('jinchuangyao', 3), slot('tiejian'), slot('zhusun', 5), slot('huichengfu'),
    ], 1)
    expect(s.used).toBe(4)
    expect(s.total).toBe(INVENTORY_SLOTS)
    expect(s.consumables).toBe(2)
    expect(s.equips).toBe(1)
    expect(s.materials).toBe(1)
  })

  it('等级不够的装备单独计数 —— 看得见却穿不上，得让玩家知道', () => {
    const s = inventorySummary([slot('jingtiedao'), slot('tiejian')], 1)
    expect(s.locked).toBe(1)
    expect(inventorySummary([slot('jingtiedao')], 6).locked).toBe(0)
  })

  it('空包与坏数据不炸，未知物品仍占一格', () => {
    expect(inventorySummary([], 1)).toEqual({
      used: 0, total: INVENTORY_SLOTS, consumables: 0, equips: 0, materials: 0, locked: 0,
    })
    expect(inventorySummary([slot('nope' as never)], 1).used).toBe(1)
    expect(inventorySummary([slot('tiejian')], NaN).locked).toBe(0)
  })
})
