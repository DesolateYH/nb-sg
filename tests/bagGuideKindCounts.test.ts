import { describe, it, expect } from 'vitest'
import * as bg from '../shared/bagGuide'

describe('bagGuide.inventoryKindCounts', () => {
  it('counts slots (not copies) per ItemKind', () => {
    const inv = [
      { itemId: 'jinchuangyao' as const, count: 5 },  // 1 consumable slot
      { itemId: 'huichengfu' as const, count: 2 },    // 1 consumable slot
      { itemId: 'zhusun' as const, count: 9 },        // 1 material slot
      { itemId: 'tiejian' as const, count: 1 },       // 1 equip slot
    ]
    const c = bg.inventoryKindCounts(inv)
    expect(c).toEqual({ currency: 0, consumable: 2, material: 1, equip: 1 })
  })

  it('skips bad slots and returns zeros for non-array input', () => {
    const c = bg.inventoryKindCounts([
      { itemId: 'toString' as never, count: 1 },
      { itemId: 'jinchuangyao' as const, count: 0 },
      null as never,
    ])
    expect(c.consumable).toBe(0)
    expect(bg.inventoryKindCounts(null as never)).toEqual({ currency: 0, consumable: 0, material: 0, equip: 0 })
  })
})
