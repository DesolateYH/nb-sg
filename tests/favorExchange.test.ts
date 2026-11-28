import { describe, it, expect } from 'vitest'
import {
  FAVOR_TIERS, favorOf, favorDelta, favorLine, repayNeed, isIndebted,
} from '../shared/relation/favorExchange'

describe('人情往来', () => {
  it('人情档从欠情到厚报，门槛递增', () => {
    expect(FAVOR_TIERS.length).toBeGreaterThanOrEqual(4)
    for (let i = 1; i < FAVOR_TIERS.length; i++) {
      expect(FAVOR_TIERS[i].min).toBeGreaterThan(FAVOR_TIERS[i - 1].min)
    }
  })

  it('favorDelta 送礼为加、受助为减，坏值归零', () => {
    expect(favorDelta(3, 1)).toBe(2)
    expect(favorDelta(0, 5)).toBe(-5)
    for (const bad of [NaN, -1, Infinity, 1.5, 'x', null] as any[]) {
      expect(favorDelta(bad, bad)).toBe(0)
    }
  })

  it('favorOf 按余额落档', () => {
    expect(favorOf(-100)).toBe(FAVOR_TIERS[0].id)
    expect(favorOf(1000)).toBe(FAVOR_TIERS[FAVOR_TIERS.length - 1].id)
    expect(favorOf(NaN)).toBe(favorOf(0))
  })

  it('isIndebted 只认负余额', () => {
    expect(isIndebted(-1)).toBe(true)
    expect(isIndebted(0)).toBe(false)
    expect(isIndebted(NaN)).toBe(false)
  })

  it('repayNeed 给出还清所需，非负', () => {
    expect(repayNeed(-10)).toBe(10)
    expect(repayNeed(5)).toBe(0)
    expect(repayNeed(NaN)).toBe(0)
  })

  it('favorLine 含档名与余额', () => {
    expect(favorLine(10).length).toBeGreaterThan(0)
    expect(favorLine(0)).toContain(FAVOR_TIERS.find((t) => t.id === favorOf(0))!.label)
  })
})
