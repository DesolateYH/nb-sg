import { describe, it, expect } from 'vitest'
import { factionGuide } from '../shared/companion/factionGuide'
import { factionZoneAt } from '../shared/factionContest'

describe('factionGuide', () => {
  it('matches holder', () => {
    expect(factionGuide(0, 'bamboo').holder).toBe(factionZoneAt(0, 'bamboo')?.holder ?? '')
  })
  it('bad input gives empty', () => {
    expect(factionGuide(NaN, 'bamboo').holder).toBe('')
    expect(factionGuide(0, 'constructor').holder).toBe('')
  })
})
