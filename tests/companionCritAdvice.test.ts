import { describe, it, expect } from 'vitest'
import { critAdvice, critAdviceText } from '../shared/companion/critAdvice'
import { ZERO_ATTRS } from '../shared/attrs'
import { CRIT_BASE_RATE } from '../shared/crit'

describe('critAdvice', () => {
  it('matches crit derivation', () => {
    expect(critAdvice(ZERO_ATTRS).rate).toBe(CRIT_BASE_RATE)
    expect(critAdvice({ ...ZERO_ATTRS, minjie: 100 }).rate).toBeGreaterThan(CRIT_BASE_RATE)
  })
  it('bad attrs give zeros', () => {
    expect(critAdvice(null)).toEqual({ rate: 0, mult: 0 })
    expect(critAdvice(NaN)).toEqual({ rate: 0, mult: 0 })
  })
  it('text', () => { expect(critAdviceText(ZERO_ATTRS)).toContain('暴击') })
})
