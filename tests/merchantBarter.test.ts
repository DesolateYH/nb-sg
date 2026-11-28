import { describe, it, expect } from 'vitest'
import { BUYBACK, STOCK } from '../shared/npc'
import {
  BARTER_RATES, barterValue, barterPossible, barterLine, barterItems,
} from '../shared/jianghu/merchantBarter'

describe('以物易物', () => {
  it('易物比价来自收购价，只收录有回收价的物品', () => {
    expect(Object.keys(BARTER_RATES).length).toBeGreaterThan(0)
    for (const item of Object.keys(BARTER_RATES)) {
      expect(Object.prototype.hasOwnProperty.call(BUYBACK, item)).toBe(true)
      expect(BARTER_RATES[item]).toBeGreaterThan(0)
    }
  })

  it('barterValue 用易物比价乘件数，坏输入给 0', () => {
    const item = Object.keys(BARTER_RATES)[0]
    expect(barterValue(item, 2)).toBe(BARTER_RATES[item] * 2)
    expect(barterValue(item, NaN)).toBe(0)
    expect(barterValue(item, -1)).toBe(0)
    expect(barterValue(item, 1.5)).toBe(0)
    expect(barterValue('nope', 2)).toBe(0)
    expect(barterValue('toString', 2)).toBe(0)
  })

  it('barterPossible 只在两种物品都有比价时为真', () => {
    const items = Object.keys(BARTER_RATES)
    expect(barterPossible(items[0], items[1])).toBe(true)
    expect(barterPossible(items[0], 'nope')).toBe(false)
    expect(barterPossible('toString', items[0])).toBe(false)
  })

  it('barterItems 列出有比价的物品（副本）', () => {
    const list = barterItems()
    expect(list.length).toBe(Object.keys(BARTER_RATES).length)
    list.push('污染')
    expect(barterItems()).not.toContain('污染')
  })

  it('barterLine 含物品与比价，未知给空串', () => {
    const item = Object.keys(BARTER_RATES)[0]
    expect(barterLine(item)).toContain(item)
    expect(barterLine('nope')).toBe('')
    expect(Object.keys(STOCK).length).toBeGreaterThan(0)
  })
})
