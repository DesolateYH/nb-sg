import { describe, it, expect } from 'vitest'
import * as pg from '../shared/priceGuide'

describe('priceGuide.liquidationBreakdown', () => {
  it('sums liquidation value per ItemKind, using buyback prices', () => {
    // 竹笋 5×10=50 (material), 貂皮 2×40=80 (material), 金创药 3×14=42 (consumable)
    const b = pg.liquidationBreakdown([
      { itemId: 'zhusun', count: 5 },
      { itemId: 'diaopi', count: 2 },
      { itemId: 'jinchuangyao', count: 3 },
    ])
    expect(b.material).toBe(130)
    expect(b.consumable).toBe(42)
    expect(b.equip).toBe(0)
    expect(b.total).toBe(172)
  })

  it('ignores non-sellable / bad slots and prototype keys', () => {
    const b = pg.liquidationBreakdown([
      { itemId: 'tiejian', count: 1 }, // 装备货郎收 50
      { itemId: 'toString' as never, count: 9 },
      { itemId: 'notreal' as never, count: 3 },
      { itemId: 'zhusun', count: 0 },
      null as never,
    ])
    expect(b.equip).toBe(50)
    expect(b.material).toBe(0)
  })

  it('returns all-zero breakdown for empty / non-array input', () => {
    for (const bad of [[], null as never, {} as never]) {
      const b = pg.liquidationBreakdown(bad)
      expect(b.total).toBe(0)
      expect(b.material).toBe(0)
      expect(b.equip).toBe(0)
    }
  })
})
