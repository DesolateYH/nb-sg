import { describe, it, expect } from 'vitest'
import { craftProfit, craftProfitText } from '../shared/companion/craftProfit'

const R = { out: 'jinchuangyao', level: 1, costs: [] }

describe('craftProfit', () => {
  it('revenue minus material value', () => {
    expect(craftProfit(R)).toBe(14)
    expect(craftProfit({ ...R, costs: [{ itemId: 'zhusun', count: 1 }] })).toBe(4)
  })
  it('bad recipe gives zero', () => {
    expect(craftProfit(null)).toBe(0)
    expect(craftProfit({ out: 'constructor', costs: [] })).toBe(0)
  })
  it('text', () => { expect(craftProfitText(R)).toContain('五铢') })
})
