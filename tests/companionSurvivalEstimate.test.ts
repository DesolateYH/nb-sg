import { describe, it, expect } from 'vitest'
import { survivalSeconds, survivalText } from '../shared/companion/survivalEstimate'

describe('survivalSeconds', () => {
  it('divides hp by incoming dps', () => {
    expect(survivalSeconds(1000, 50)).toBe(20)
    expect(survivalSeconds(100, 0)).toBe(0)
  })
  it('hostile inputs give zero', () => {
    expect(survivalSeconds(NaN, 10)).toBe(0)
    expect(survivalSeconds(100, -1)).toBe(0)
    expect(survivalSeconds(Infinity, 1)).toBe(0)
  })
  it('text', () => {
    expect(survivalText(1000, 50)).toContain('20 秒')
  })
})
