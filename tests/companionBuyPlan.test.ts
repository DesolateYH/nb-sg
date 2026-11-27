import { describe, it, expect } from 'vitest'
import { buyPlan, buyPlanText } from '../shared/companion/buyPlan'

describe('buyPlan', () => {
  it('computes missing counts and cost from stock', () => {
    const recipe = { out: 'tiejian', level: 1, costs: [{ itemId: 'jinchuangyao', count: 5 }] }
    expect(buyPlan(recipe, { jinchuangyao: 2 })).toEqual([{ itemId: 'jinchuangyao', need: 3, cost: 3 * 30 }])
    expect(buyPlan(recipe, { jinchuangyao: 9 })).toEqual([])
  })
  it('bad input gives empty', () => {
    expect(buyPlan(null, {})).toEqual([])
    expect(buyPlan({ costs: [] }, null)).toEqual([])
  })
  it('text', () => { expect(buyPlanText({ costs: [{ itemId: 'jinchuangyao', count: 1 }] }, {})).toContain('需') })
  it('unsafe-integer cost rows are skipped', () => {
    expect(buyPlan({ costs: [{ itemId: 'jinchuangyao', count: Number.MAX_SAFE_INTEGER }] }, {})).toEqual([])
  })
  it('text total stays a safe integer when many safe rows overflow the sum', () => {
    const costs = Array.from({ length: 100 }, () => ({ itemId: 'jinchuangyao', count: 1e14 }))
    expect(buyPlanText({ costs }, {})).toContain('共 0 五铢')
  })
})
