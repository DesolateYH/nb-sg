import { describe, it, expect } from 'vitest'
import { dpsEstimate, dpsText } from '../shared/companion/dpsEstimate'

describe('dpsEstimate', () => {
  it('power over cooldown', () => {
    expect(dpsEstimate(200, 0.5)).toBe(400)
    expect(dpsEstimate(200, Infinity)).toBe(0)
    expect(dpsEstimate(NaN, 0.5)).toBe(0)
  })
  it('text', () => {
    expect(dpsText(200, 0.5)).toContain('400')
  })
})
