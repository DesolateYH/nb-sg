import { describe, it, expect } from 'vitest'
import { partyAdvice } from '../shared/companion/partyAdvice'
import { partySharePreview } from '../shared/party'

describe('partyAdvice', () => {
  it('matches party share preview', () => {
    expect(partyAdvice(100, 4)).toEqual(partySharePreview(100, 4))
  })
  it('bad inputs degrade', () => {
    expect(partyAdvice(NaN, 4).base).toBe(0)
    expect(partyAdvice(100, NaN).members).toBe(1)
  })
})
