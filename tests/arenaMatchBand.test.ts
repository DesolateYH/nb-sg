import { describe, expect, it } from 'vitest'
import { MATCH_BANDS, matchBandLine, matchBandOf } from '../shared/arenaMatchBand'

describe('arena match gap bands (demo-created wording)', () => {
  it('maps small gaps to the even band and boundaries stay inclusive', () => {
    expect(matchBandOf(0)?.id).toBe('even')
    expect(matchBandOf(50)?.id).toBe('even')
    expect(matchBandOf(51)?.id).toBe('close')
  })

  it('grows through close, clear and lopsided as the gap widens', () => {
    expect(matchBandOf(150)?.id).toBe('close')
    expect(matchBandOf(300)?.id).toBe('clear')
    expect(matchBandOf(301)?.id).toBe('lopsided')
    expect(matchBandOf(5000)?.id).toBe('lopsided')
  })

  it('returns null for negative or non-finite gaps instead of a fake band', () => {
    expect(matchBandOf(-1)).toBeNull()
    expect(matchBandOf(NaN)).toBeNull()
    expect(matchBandOf(Infinity)).toBeNull()
  })

  it('every band carries a non-empty label and the bands are ordered', () => {
    for (const b of MATCH_BANDS) expect(b.label.length).toBeGreaterThan(0)
    for (let i = 1; i < MATCH_BANDS.length; i++) {
      expect(MATCH_BANDS[i].maxGap).toBeGreaterThan(MATCH_BANDS[i - 1].maxGap)
    }
  })

  it('matchBandLine reads the gap between two ratings as one readable line', () => {
    expect(matchBandLine(1000, 1000)).toBe('势均力敌（分差 0）')
    expect(matchBandLine(1000, 1120)).toBe('略有差距（分差 120）')
    expect(matchBandLine(1500, 1000)).toBe('实力悬殊（分差 500）')
  })

  it('matchBandLine is empty when either rating is not finite', () => {
    expect(matchBandLine(NaN, 1000)).toBe('')
    expect(matchBandLine(1000, Infinity)).toBe('')
  })
})
