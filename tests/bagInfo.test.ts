import { describe, it, expect } from 'vitest'
import { inventorySummary, inventorySlotAudit, slotHealthOf } from '../client/ui/bagInfo'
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

describe('slotHealthOf 单格健康分类', () => {
  it('五类坏法与正常格各自归类，id 未知优先于坏 count', () => {
    expect(slotHealthOf(slot('jinchuangyao', 3))).toBe('ok')
    expect(slotHealthOf(null)).toBe('phantom')
    expect(slotHealthOf(42 as never)).toBe('phantom')
    expect(slotHealthOf({ itemId: undefined, count: 1 } as never)).toBe('missing-id')
    expect(slotHealthOf({ itemId: 'nope', count: NaN } as never)).toBe('unknown-id')
    expect(slotHealthOf({ itemId: 'tiejian', count: -2 } as never)).toBe('bad-count')
    expect(slotHealthOf({ itemId: 'tiejian', count: Infinity } as never)).toBe('bad-count')
  })

  it('审计的每一类计数都等于按单格分类筛出的条数（同一判据）', () => {
    const inv = [
      slot('jinchuangyao', 3), slot('tiejian', Infinity), null,
      { itemId: 'nope', count: 1 }, { itemId: undefined, count: 1 },
    ] as unknown as InventorySlot[]
    const a = inventorySlotAudit(inv)
    const of = (h: string) => inv.filter((s) => slotHealthOf(s) === h).length
    expect(a.phantom).toBe(of('phantom'))
    expect(a.missingId).toBe(of('missing-id'))
    expect(a.unknownId).toBe(of('unknown-id'))
    expect(a.badCount).toBe(of('bad-count'))
    expect(a.used).toBe(of('ok') + of('bad-count') + of('unknown-id'))
  })
})
