import { describe, it, expect } from 'vitest'
import { priceSpread, priceSpreadText } from '../shared/companion/priceSpread'

describe('priceSpread', () => {
  it('stock minus buyback, never negative', () => {
    expect(priceSpread('jinchuangyao')).toBe(30 - 14)
    expect(priceSpread('constructor')).toBe(0)
  })
  it('text', () => { expect(priceSpreadText('jinchuangyao')).toContain('差价') })
})
