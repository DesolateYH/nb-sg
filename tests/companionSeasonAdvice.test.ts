import { describe, it, expect } from 'vitest'
import { seasonAdvice } from '../shared/companion/seasonAdvice'
import { seasonIndexOf, seasonRemainingMs } from '../shared/arenaSeason'

describe('seasonAdvice', () => {
  it('matches season derivation', () => {
    const ms = Date.UTC(2026, 2, 1)
    const a = seasonAdvice(ms)
    expect(a.index).toBe(seasonIndexOf(ms))
    expect(a.remainMs).toBe(seasonRemainingMs(ms))
  })
  it('bad ms gives zeros', () => {
    expect(seasonAdvice(NaN)).toEqual({ index: 0, remainMs: 0, text: '' })
  })
})
