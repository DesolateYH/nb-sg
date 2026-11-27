import { describe, it, expect } from 'vitest'
import { travelChoice } from '../shared/companion/travelChoice'

describe('travelChoice', () => {
  it('walks when near a station, uses scroll when far', () => {
    expect(travelChoice(4800, 4800).scrollBetter).toBe(false)
    expect(travelChoice(0, 0).scrollBetter).toBe(true)
  })
  it('bad coords give zero distance', () => {
    expect(travelChoice(NaN, 0).dist).toBe(0)
  })
  it('extreme finite coords do not leak Infinity distance', () => {
    const r = travelChoice(1.5e308, 1.5e308)
    expect(Number.isFinite(r.dist)).toBe(true)
    expect(r.dist).toBeGreaterThanOrEqual(0)
    expect(r.scrollBetter).toBe(false)
  })
})
