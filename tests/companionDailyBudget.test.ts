import { describe, it, expect } from 'vitest'
import { dailyBudget, dailyBudgetText } from '../shared/companion/dailyBudget'

describe('dailyBudget', () => {
  it('scales exp with kills and caps', () => {
    const a = dailyBudget(5, 10)
    const b = dailyBudget(5, 20)
    expect(Math.abs(b.exp - a.exp * 2)).toBeLessThanOrEqual(1)
    expect(dailyBudget(5, 5000).exp).toBe(dailyBudget(5, 1000).exp)
  })
  it('bad input gives zero', () => {
    expect(dailyBudget(NaN, 10)).toEqual({ exp: 0, wuzhu: 0 })
    expect(dailyBudget(5, -1)).toEqual({ exp: 0, wuzhu: 0 })
  })
  it('text', () => { expect(dailyBudgetText(5, 10)).toContain('经验') })
})
