import { describe, expect, it } from 'vitest'
import { matchBandLine, matchBandOf } from '../shared/arenaMatchBand'

describe('arena match band 的「略有差距」上界（含）为 150，151 起进入「差距明显」', () => {
  it('分差 151 不再是略有差距，而是差距明显', () => {
    expect(matchBandOf(151)?.id).toBe('clear')
  })

  it('整数分差 151 的文案落在差距明显', () => {
    expect(matchBandLine(1000, 1151)).toBe('差距明显（分差 151）')
  })
})
