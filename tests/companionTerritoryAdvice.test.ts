import { describe, it, expect } from 'vitest'
import { territoryAdvice } from '../shared/companion/territoryAdvice'
import { territoryHoldAt } from '../shared/world/factionTerritory'

describe('territoryAdvice', () => {
  it('matches hold', () => {
    expect(territoryAdvice('zhongzhou', 0)).toBe(territoryHoldAt('zhongzhou', 0)?.holder ?? '')
  })
  it('bad input gives empty', () => {
    expect(territoryAdvice('constructor', 0)).toBe('')
    expect(territoryAdvice('zhongzhou', NaN)).toBe('')
  })
})
