import { describe, it, expect } from 'vitest'
import { arenaAdvice } from '../shared/companion/arenaAdvice'
import { winProbability, ratingDelta } from '../shared/arenaRating'

describe('arenaAdvice', () => {
  it('equal rating is 50 percent', () => {
    const a = arenaAdvice(1000, 1000)
    expect(a.win).toBe(winProbability(1000, 1000))
    expect(a.gain).toBe(ratingDelta(1000, 1000, true))
    expect(a.loss).toBe(ratingDelta(1000, 1000, false))
  })
  it('bad input gives zeros', () => {
    expect(arenaAdvice(NaN, 1000)).toEqual({ win: 0, gain: 0, loss: 0 })
  })
})
