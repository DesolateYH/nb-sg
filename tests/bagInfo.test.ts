import { describe, it, expect } from 'vitest'
import { inventorySummary, inventorySlotAudit } from '../client/ui/bagInfo'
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

describe('inventorySlotAudit 坏槽审计', () => {
  it('把缺 id / 未知 id / 坏 count / 空位分开计数，used 与 inventorySummary 同源', () => {
    const a = inventorySlotAudit([
      slot('jinchuangyao', 3),
      { itemId: undefined, count: 1 },
      { itemId: 'nope', count: 1 },
      { itemId: 'tiejian', count: NaN },
      null,
    ] as unknown as InventorySlot[])
    expect(a.total).toBe(5)
    expect(a.used).toBe(3)
    expect(a.missingId).toBe(1)
    expect(a.unknownId).toBe(1)
    expect(a.badCount).toBe(1)
    expect(a.phantom).toBe(1)
    expect(inventorySummary([
      slot('jinchuangyao', 3), slot('nope' as never), slot('tiejian'),
    ], 1).used).toBe(a.used)
  })

  it('空输入与畸形数组不抛错', () => {
    expect(inventorySlotAudit(null)).toEqual({
      total: 0, used: 0, missingId: 0, unknownId: 0, badCount: 0, phantom: 0,
    })
    expect(inventorySlotAudit(undefined).total).toBe(0)
    expect(inventorySlotAudit(42 as unknown as InventorySlot[]).total).toBe(0)
  })
})
