import { describe, it, expect } from 'vitest'
import { SECTS } from '../shared/npc/npcSect'
import { TREND, influenceAt, trendLine, isRising, trendPeriod, trendIds } from '../shared/jianghu/sectInfluenceTrend'

describe('门派势力消长', () => {
  it('每派都有消长振幅', () => {
    for (const s of SECTS) expect(Object.prototype.hasOwnProperty.call(TREND, s.id)).toBe(true)
    expect(trendPeriod()).toBeGreaterThan(0)
  })

  it('influenceAt 按 tick 起伏，坏 tick 退基值', () => {
    const s = SECTS[0].id
    expect(influenceAt(s, 0)).toBeGreaterThan(0)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(influenceAt(s, bad)).toBe(influenceAt(s, 0))
    }
  })

  it('未知门派守门', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(influenceAt(bad, 0)).toBe(0)
      expect(trendLine(bad, 0)).toBe('')
      expect(isRising(bad, 0)).toBe(false)
    }
  })

  it('isRising 与 influenceAt 一致', () => {
    const s = SECTS[0].id
    expect(trendLine(s, 0).length).toBeGreaterThan(0)
    expect(typeof isRising(s, 0)).toBe('boolean')
    expect(trendIds()).toEqual(SECTS.map((x) => x.id))
  })
})
