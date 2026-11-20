import { describe, it, expect } from 'vitest'
import * as ss from '../shared/socialStanding'

describe('socialStanding.standingProgress', () => {
  it('reports the next title and how many levels away (demo thresholds 1/5/15/25)', () => {
    const r = ss.standingProgress(1)
    expect(r).not.toBeNull()
    expect(r!.name).toBe('小有名气')
    expect(r!.levels).toBe(4) // 1 → 5
    const r2 = ss.standingProgress(6)
    expect(r2!.name).toBe('一方豪杰')
    expect(r2!.levels).toBe(9) // 6 → 15
  })

  it('returns null at max title and for bad levels', () => {
    expect(ss.standingProgress(25)).toBeNull()
    expect(ss.standingProgress(30)).toBeNull()
    expect(ss.standingProgress(NaN)).toBeNull()
  })
})
