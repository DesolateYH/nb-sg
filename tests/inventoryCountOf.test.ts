import { describe, it, expect } from 'vitest'
import { inventoryCountOf, craftSummary } from '../client/ui/craftInfo'

describe('inventoryCountOf', () => {
  it('与页头摘要同口径：坏数量不污染材料计数', () => {
    const inv = [
      { itemId: 'canyu', count: NaN },
      { itemId: 'canyu', count: 2 },
      { itemId: 'canyu', count: -5 },
      { itemId: 'canyu', count: 1.9 },
    ] as never
    expect(inventoryCountOf(inv, 'canyu')).toBe(3)
  })

  it('空背包与非数组返回 0，原型链键不算材料', () => {
    expect(inventoryCountOf(null, 'canyu')).toBe(0)
    expect(inventoryCountOf([] as never, 'canyu')).toBe(0)
    expect(inventoryCountOf([{ itemId: 'toString', count: 9 }] as never, 'canyu')).toBe(0)
  })

  it('页头摘要也用同一把尺：坏数量不会把「可造」错算出来', () => {
    const inv = [
      { itemId: 'chitiekuang', count: NaN },
      { itemId: 'chitiekuang', count: 6 },
      { itemId: 'dongwupi', count: 3 },
      { itemId: 'canyu', count: 2 },
    ] as never
    expect(craftSummary(inv, 260, 12, true).craftable).toBe(1)
  })
})
