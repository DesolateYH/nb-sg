import { describe, it, expect } from 'vitest'
import * as bg from '../shared/bagGuide'

describe('bagGuide.inventoryGroup', () => {
  it('groups inventory slots by their ItemKind', () => {
    const inv = [
      { itemId: 'jinchuangyao' as const, count: 3 },   // consumable
      { itemId: 'tiejian' as const, count: 1 },        // equip
      { itemId: 'zhusun' as const, count: 5 },         // material
      { itemId: 'huichengfu' as const, count: 2 },     // consumable
    ]
    const g = bg.inventoryGroup(inv)
    expect(g.consumable.map((s) => s.itemId)).toEqual(['jinchuangyao', 'huichengfu'])
    expect(g.equip.map((s) => s.itemId)).toEqual(['tiejian'])
    expect(g.material.map((s) => s.itemId)).toEqual(['zhusun'])
    expect(g.currency).toEqual([])
  })

  it('skips bad slots (null, unknown id, bad count, prototype keys)', () => {
    const g = bg.inventoryGroup([
      null,
      { itemId: 'toString', count: 1 },
      { itemId: 'jinchuangyao', count: 0 },
      { itemId: undefined, count: 1 },
      { itemId: 'tiejian', count: 1 },
    ] as never)
    expect(g.consumable).toEqual([])
    expect(g.equip.map((s) => s.itemId)).toEqual(['tiejian'])
  })

  it('returns empty groups for non-array / undefined input', () => {
    for (const bad of [null, undefined, {}, 5] as never[]) {
      const g = bg.inventoryGroup(bad)
      expect(g.consumable).toEqual([])
      expect(g.equip).toEqual([])
      expect(g.material).toEqual([])
      expect(g.currency).toEqual([])
    }
  })
})
