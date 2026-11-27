import { describe, it, expect } from 'vitest'
import { regionAdvice } from '../shared/companion/regionAdvice'
import { zoneForLevel } from '../shared/zoneForLevel'
import { zoneDangerStars } from '../shared/zoneDanger'

describe('regionAdvice', () => {
  it('matches zone derivation', () => {
    const r = regionAdvice(5)
    expect(r.terrain).toBe(zoneForLevel(5))
    expect(r.stars).toBe(zoneDangerStars(zoneForLevel(5)))
  })
  it('bad level gives empty', () => { expect(regionAdvice(NaN).terrain).toBe('') })
})
