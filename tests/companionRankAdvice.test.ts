import { describe, it, expect } from 'vitest'
import { rankAdvice } from '../shared/companion/rankAdvice'
import { rankBadge } from '../shared/rankGuide'

describe('rankAdvice', () => {
  it('badge or unranked', () => {
    expect(rankAdvice(1)).toBe(rankBadge(1))
    expect(rankAdvice(50)).toBe('未上榜')
    expect(rankAdvice(NaN)).toBe('未上榜')
  })
})
