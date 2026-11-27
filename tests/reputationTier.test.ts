import { describe, it, expect } from 'vitest'
import {
  REP_TIERS, tierOf, repProgress, repLine, nextTier, repOf,
} from '../shared/jianghu/reputationTier'

describe('江湖声望阶段', () => {
  it('声望档从无名到宗师，门槛递增', () => {
    expect(REP_TIERS.length).toBeGreaterThanOrEqual(5)
    for (let i = 1; i < REP_TIERS.length; i++) {
      expect(REP_TIERS[i].min).toBeGreaterThan(REP_TIERS[i - 1].min)
    }
  })

  it('tierOf 按声望落档，坏输入退到首档', () => {
    expect(tierOf(0)).toBe(REP_TIERS[0].id)
    for (const bad of [NaN, -1, Infinity, 1.5, 'x', null] as any[]) {
      expect(tierOf(bad)).toBe(REP_TIERS[0].id)
    }
    expect(tierOf(1000)).toBe(REP_TIERS[REP_TIERS.length - 1].id)
  })

  it('nextTier 给出下一档或 null，repProgress 给出剩余声望', () => {
    expect(nextTier(0)).not.toBeNull()
    expect(nextTier(100000)).toBeNull()
    const p = repProgress(0)!
    expect(p.remain).toBe(REP_TIERS[1].min - REP_TIERS[0].min)
    expect(repProgress(100000)).toBeNull()
  })

  it('repOf 从战绩与成就数现算声望', () => {
    expect(repOf(0, 0)).toBe(0)
    expect(repOf(10, 2)).toBeGreaterThan(repOf(10, 0))
    for (const bad of [NaN, -1, 1.5, Infinity, 'x', null] as any[]) {
      expect(repOf(bad, bad)).toBe(0)
    }
  })

  it('repLine 含档名与声望值', () => {
    const line = repLine(100)
    expect(line.length).toBeGreaterThan(0)
    expect(repLine(NaN)).toContain(REP_TIERS[0].label)
  })
})
