import { describe, it, expect } from 'vitest'
import { homesteadAdvice } from '../shared/companion/homesteadAdvice'
import { homesteadAchieveCount } from '../shared/homestead/summary'

describe('homesteadAdvice', () => {
  it('matches achievement count', () => {
    expect(homesteadAdvice(2)).toEqual({ ...homesteadAchieveCount(null, { visits: 2 }), text: expect.any(String) })
  })
  it('bad visits treated as zero', () => {
    expect(homesteadAdvice(NaN)).toEqual({ ...homesteadAchieveCount(null, { visits: 0 }), text: expect.any(String) })
  })
})
