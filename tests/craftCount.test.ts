import { describe, it, expect } from 'vitest'
import {
  cleanCount,
  countOfItem,
  shortOf,
  recipeCounts,
} from '../client/ui/craftCount'
import { inventoryCountOf } from '../client/ui/craftInfo'
import { RECIPES, type Recipe } from '../shared/craft'
import type { InventorySlot, ItemId } from '../shared/types'

const slot = (itemId: ItemId, count: number): InventorySlot => ({ itemId, count })

describe('craftCount R1 核心计数清洗', () => {
  it('cleanCount 把坏数收窄成安全非负整数，超大值封顶而非归零', () => {
    expect(cleanCount(NaN)).toBe(0)
    expect(cleanCount(Infinity)).toBe(0)
    expect(cleanCount(-Infinity)).toBe(0)
    expect(cleanCount(-3)).toBe(0)
    expect(cleanCount(2.9)).toBe(2)
    expect(cleanCount(7)).toBe(7)
    expect(cleanCount(1e20)).toBe(Number.MAX_SAFE_INTEGER)
    expect(cleanCount(Number.MAX_SAFE_INTEGER)).toBe(Number.MAX_SAFE_INTEGER)
    expect(cleanCount('9')).toBe(0)
  })

  it('countOfItem 只数同类且形状合法的格子，坏槽跳过', () => {
    const inv = [
      slot('zhusun', 2), slot('zhusun', 3), slot('lugen', 9),
      null as unknown as InventorySlot,
      slot('zhusun', NaN),
      { itemId: 'nope', count: 5 } as unknown as InventorySlot,
    ]
    expect(countOfItem(inv, 'zhusun')).toBe(5)
    expect(countOfItem(inv, 'lugen')).toBe(9)
    expect(countOfItem(null, 'zhusun')).toBe(0)
  })

  it('craftInfo.inventoryCountOf 与 countOfItem 同一口径，不各写一份', () => {
    const inv = [slot('zhusun', 2.9), slot('zhusun', -1), slot('zhusun', NaN)]
    expect(inventoryCountOf(inv, 'zhusun')).toBe(countOfItem(inv, 'zhusun'))
    expect(inventoryCountOf(inv, 'zhusun')).toBe(2)
  })

  it('shortOf 缺口非负，recipeCounts 按方子逐项派生', () => {
    expect(shortOf(2, 5)).toBe(0)
    expect(shortOf(5, 2)).toBe(3)
    expect(shortOf(NaN, 2)).toBe(0)
    const r: Recipe = RECIPES[0]
    const rows = recipeCounts(r, [slot('chitiekuang', 6), slot('dongwupi', 3)])
    expect(rows).toHaveLength(r.costs.length)
    expect(rows.find((x) => x.itemId === 'canyu')?.short).toBe(2)
    expect(rows.find((x) => x.itemId === 'chitiekuang')?.short).toBe(0)
  })
})

describe('craftCount R2 边界/极值/守门', () => {
  it('shortOf 的 have 也走清洗，坏值不产出 NaN 缺口', () => {
    expect(shortOf(5, NaN)).toBe(5)
    expect(shortOf(5, Infinity)).toBe(5)
    expect(shortOf(5, -1)).toBe(5)
    expect(shortOf(5, 2.9)).toBe(3)
  })

  it('recipeCounts 跳过坏材料行，null 配方/坏 costs 返回空', () => {
    const r = {
      out: 'x', level: 1, wuzhu: 0,
      costs: [null, { itemId: 'zhusun', count: 2 }, undefined],
    } as unknown as Recipe
    const rows = recipeCounts(r, [slot('zhusun', 1)])
    expect(rows).toHaveLength(1)
    expect(rows[0].short).toBe(1)
    expect(recipeCounts(null, [])).toEqual([])
    expect(recipeCounts({ costs: 'bad' } as unknown as Recipe, [])).toEqual([])
  })

  it('countOfItem 非字符串 id 与坏槽不冒充有效格', () => {
    const inv = [
      { itemId: undefined, count: 7 }, slot('zhusun', 1), null,
    ] as unknown as InventorySlot[]
    expect(countOfItem(inv, 'zhusun')).toBe(1)
    expect(countOfItem(inv, undefined as unknown as string)).toBe(0)
    expect(countOfItem([slot('zhusun', 5)], 123 as unknown as string)).toBe(0)
  })

  it('cleanCount 极小值/负零/对象/数组都归零', () => {
    expect(cleanCount(Number.MIN_VALUE)).toBe(0)
    expect(cleanCount(-0)).toBe(0)
    expect(cleanCount({})).toBe(0)
    expect(cleanCount([])).toBe(0)
    expect(cleanCount(true)).toBe(0)
  })
})
