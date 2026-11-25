import { describe, it, expect } from 'vitest'
import {
  cleanCount,
  countOfItem,
  shortOf,
  recipeCounts,
} from '../client/ui/craftCount'
import { inventoryCountOf, craftSummary } from '../client/ui/craftInfo'
import {
  craftCountBoard,
  materialShortText,
  craftBoardText,
  craftBoardRows,
  craftCountBadge,
} from '../client/ui/craftCount'
import { craftCountAudit } from '../client/ui/craftCountAudit'
import { itemName } from '../shared/items'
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

describe('craftCount R3 与既有数据集成', () => {
  it('craftCountBoard 逐方子派生门禁，汇总与 craftSummary 一致', () => {
    const inv = [slot('chitiekuang', 6), slot('dongwupi', 3), slot('canyu', 2)]
    for (const nearSmith of [true, false]) {
      const board = craftCountBoard(inv, 260, 12, nearSmith)
      const s = craftSummary(inv, 260, 12, nearSmith)
      expect([board.craftable, board.levelLocked, board.shortMaterials, board.shortMoney])
        .toEqual([s.craftable, s.levelLocked, s.shortMaterials, s.shortMoney])
      expect(board.rows).toHaveLength(RECIPES.length)
      const r0 = board.rows[0]
      expect(r0.out).toBe(RECIPES[0].out)
      expect(r0.materialRows).toHaveLength(RECIPES[0].costs.length)
      expect(r0.matOk).toBe(true)
    }
  })

  it('坏输入下 board 与 summary 仍同判，不各算一套', () => {
    const inv = [slot('chitiekuang', NaN), slot('dongwupi', -2), slot('canyu', 1.5)]
    for (const nearSmith of [true, false]) {
      const board = craftCountBoard(inv, NaN, NaN, nearSmith)
      const s = craftSummary(inv, NaN, NaN, nearSmith)
      expect([board.craftable, board.levelLocked, board.shortMaterials, board.shortMoney])
        .toEqual([s.craftable, s.levelLocked, s.shortMaterials, s.shortMoney])
    }
  })
})

describe('craftCount R4 派生/呈现', () => {
  it('materialShortText 用既有 itemName 拼缺口，齐料返回空串', () => {
    const r = RECIPES[0]
    const rows = recipeCounts(r, [])
    const text = materialShortText(rows)
    expect(text).toContain(itemName(r.costs[0].itemId))
    expect(text).toContain('还差')
    const full = recipeCounts(r, r.costs.map((c) => slot(c.itemId, c.count)))
    expect(materialShortText(full)).toBe('')
  })

  it('craftBoardText / craftBoardRows 四类读数同源，坏 board 不产 NaN', () => {
    const board = craftCountBoard([], 0, 1, true)
    expect(craftBoardText(board)).toContain('可造 0')
    expect(craftBoardText(board)).toContain('缺料')
    const rows = craftBoardRows(board)
    expect(rows.map((x) => x.name)).toEqual(['可造', '等级未到', '缺料', '缺钱'])
    expect(rows.every((x) => Number.isInteger(x.value))).toBe(true)
  })

  it('craftCountBadge 有可造突出可造数，否则按第一道锁给提示', () => {
    const none = craftCountBadge(craftCountBoard([], 0, 1, true))
    expect(none).toContain('缺')
    const ready = craftCountBoard([
      slot('chitiekuang', 6), slot('dongwupi', 3), slot('canyu', 2),
    ], 260, 12, true)
    expect(craftCountBadge(ready)).toContain('可造 1')
  })
})

describe('craftCount R5 不变量审计', () => {
  it('默认确定性抽查通过全部计数不变量', () => {
    const a = craftCountAudit()
    expect(a.ok).toBe(true)
    expect(a.mismatch).toEqual([])
    expect(a.samples).toBeGreaterThan(0)
  })

  it('samples 参数守门：0 / 负数 / 非整数 / 超大数 / 非数字', () => {
    expect(craftCountAudit(0).samples).toBe(0)
    expect(craftCountAudit(-3).samples).toBe(0)
    expect(craftCountAudit(2.5).samples).toBe(0)
    expect(craftCountAudit(1e9).samples).toBe(1000)
    expect(craftCountAudit('10' as unknown as number).samples).toBe(0)
    expect(craftCountAudit(NaN).samples).toBe(0)
  })

  it('确定性：两次默认审计逐字段相同', () => {
    expect(craftCountAudit()).toEqual(craftCountAudit())
  })

  it('每次从同一随机种子起步，不被上一次调用带偏', () => {
    const a = craftCountAudit(40)
    craftCountAudit(200)
    const b = craftCountAudit(40)
    expect(a).toEqual(b)
  })
})
