import { describe, it, expect } from 'vitest'
import * as rg from '../shared/rankGuide'

describe('rankGuide.rankBadge', () => {
  it('labels top ranks and returns empty beyond the badge threshold', () => {
    // 门槛 demo 自创：第 1 名「榜首」、2~3「前三」、4~10「前十」，其余空
    expect(rg.rankBadge(1)).toBe('榜首')
    expect(rg.rankBadge(2)).toBe('前三')
    expect(rg.rankBadge(3)).toBe('前三')
    expect(rg.rankBadge(4)).toBe('前十')
    expect(rg.rankBadge(10)).toBe('前十')
    expect(rg.rankBadge(11)).toBe('')
  })

  it('returns empty for invalid ranks', () => {
    expect(rg.rankBadge(0)).toBe('')
    expect(rg.rankBadge(-1)).toBe('')
    expect(rg.rankBadge(NaN)).toBe('')
    expect(rg.rankBadge(1.5)).toBe('')
  })
})
