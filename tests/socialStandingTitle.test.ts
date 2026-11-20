import { describe, it, expect } from 'vitest'
import * as ss from '../shared/socialStanding'

describe('socialStanding.standingTitle', () => {
  it('maps level to the demo title bracket', () => {
    expect(ss.standingTitle(1)).toBe('初入江湖')
    expect(ss.standingTitle(5)).toBe('小有名气')
    expect(ss.standingTitle(15)).toBe('一方豪杰')
    expect(ss.standingTitle(25)).toBe('名震巴郡')
  })

  it('clamps bad / negative / fractional levels to the first bracket', () => {
    expect(ss.standingTitle(0)).toBe('初入江湖')
    expect(ss.standingTitle(-5)).toBe('初入江湖')
    expect(ss.standingTitle(NaN)).toBe('初入江湖')
    expect(ss.standingTitle(Infinity)).toBe('名震巴郡')
    expect(ss.standingTitle(2.9)).toBe('初入江湖')
    expect(ss.standingTitle(5.9)).toBe('初入江湖')
    expect(ss.standingTitle(25.1)).toBe('初入江湖')
  })
})
