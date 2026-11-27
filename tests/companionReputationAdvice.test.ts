import { describe, it, expect } from 'vitest'
import { reputationAdvice } from '../shared/companion/reputationAdvice'
import { standingTitle, standingProgress } from '../shared/socialStanding'

describe('reputationAdvice', () => {
  it('matches standing derivation', () => {
    const r = reputationAdvice(5)
    expect(r.title).toBe(standingTitle(5))
    expect(r.next).toEqual(standingProgress(5))
  })
  it('bad level gives lowest tier', () => {
    expect(reputationAdvice(NaN).title).toBe(standingTitle(0))
  })
})
