import { describe, it, expect } from 'vitest'
import { liquidationValue } from '../shared/npc'

describe('liquidationValue', () => {
  it('按收购价累加背包里卖得掉的格子，货币本身不算', () => {
    expect(liquidationValue([
      { itemId: 'diaopi', count: 2 },
      { itemId: 'zhusun', count: 3 },
      { itemId: 'wuzhu', count: 999 },
    ])).toBe(2 * 40 + 3 * 10)
  })

  it('造物、原型链键与不收的东西都不算钱', () => {
    expect(liquidationValue([
      { itemId: 'chitiezhongjian', count: 1 },
      { itemId: 'toString' as never, count: 5 },
    ])).toBe(0)
  })

  it('坏背包、小数与负数件退化到 0，不抛错', () => {
    expect(liquidationValue(null as never)).toBe(0)
    expect(liquidationValue([
      { itemId: 'tiejian', count: -1 },
      { itemId: 'tiejian', count: 1.5 },
    ])).toBe(0)
  })
})
