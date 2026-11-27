import { describe, it, expect } from 'vitest'
import { fightSummary, fightSummaryText } from '../shared/companion/fightSummary'

describe('fightSummary', () => {
  it('aggregates safe integer fields', () => {
    const s = fightSummary([{ kills: 2, damage: 100, exp: 30 }, { kills: 1, damage: 50, exp: 20 }])
    expect(s).toEqual({ kills: 3, damage: 150, exp: 50 })
  })
  it('bad rows skipped', () => {
    expect(fightSummary(null)).toEqual({ kills: 0, damage: 0, exp: 0 })
    expect(fightSummary([{ kills: NaN, damage: -1, exp: 1.5 }])).toEqual({ kills: 0, damage: 0, exp: 0 })
  })
  it('text', () => { expect(fightSummaryText([{ kills: 1 }])).toContain('击杀') })
})
