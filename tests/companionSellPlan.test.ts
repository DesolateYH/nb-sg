import { describe, it, expect } from 'vitest'
import { sellPlan, sellPlanText } from '../shared/companion/sellPlan'

describe('sellPlan', () => {
  it('sorts by total value and skips unsellable', () => {
    const rows = sellPlan([{ itemId: 'zhusun', count: 2 }, { itemId: 'constructor', count: 9 }, { itemId: 'lugen', count: 1 }])
    expect(rows.length).toBe(2)
    expect(rows[0].total).toBeGreaterThanOrEqual(rows[1].total)
  })
  it('bad inventory gives empty', () => {
    expect(sellPlan(null)).toEqual([])
    expect(sellPlan([{ itemId: 'zhusun', count: NaN }])).toEqual([])
  })
  it('text', () => { expect(sellPlanText([{ itemId: 'zhusun', count: 2 }])).toContain('卖') })
  it('unsafe-integer total rows are skipped', () => {
    expect(sellPlan([{ itemId: 'zhusun', count: Number.MAX_SAFE_INTEGER }])).toEqual([])
  })
})
