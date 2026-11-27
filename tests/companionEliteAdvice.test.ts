import { describe, it, expect } from 'vitest'
import { eliteAdvice } from '../shared/companion/eliteAdvice'
import { rareEliteCountdown } from '../shared/rareEliteCountdown'

describe('eliteAdvice', () => {
  it('matches countdown', () => {
    expect(eliteAdvice(0).remain).toBe(rareEliteCountdown(0))
  })
  it('text', () => { expect(eliteAdvice(0).text).toContain('精英') })
})
