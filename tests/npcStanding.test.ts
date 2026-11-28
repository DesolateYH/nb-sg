import { describe, it, expect } from 'vitest'
import {
  STANDINGS, standingOf, standingLine, standingBonus, isRenowned, standingCount,
} from '../shared/social/npcStanding'

describe('江湖地位', () => {
  it('地位档门槛递增且标签完整', () => {
    expect(STANDINGS.length).toBeGreaterThanOrEqual(4)
    for (let i = 1; i < STANDINGS.length; i++) {
      expect(STANDINGS[i].min).toBeGreaterThan(STANDINGS[i - 1].min)
    }
    for (const s of STANDINGS) expect(s.label.length).toBeGreaterThan(0)
  })

  it('standingOf 按声望落档，坏值退首档', () => {
    expect(standingOf(0)).toBe(STANDINGS[0].id)
    expect(standingOf(100000)).toBe(STANDINGS[STANDINGS.length - 1].id)
    for (const bad of [NaN, -1, Infinity, 1.5, 'x', null] as any[]) {
      expect(standingOf(bad)).toBe(STANDINGS[0].id)
    }
  })

  it('standingCount 与档位数一致', () => {
    expect(standingCount()).toBe(STANDINGS.length)
  })

  it('standingBonus 是整数且高档更高', () => {
    expect(Number.isInteger(standingBonus(0))).toBe(true)
    expect(standingBonus(100000)).toBeGreaterThan(standingBonus(0))
  })

  it('isRenowned 只认高档', () => {
    expect(isRenowned(100000)).toBe(true)
    expect(isRenowned(0)).toBe(false)
    expect(isRenowned(NaN)).toBe(false)
  })

  it('standingLine 含档名', () => {
    const tier = STANDINGS.find((s) => s.id === standingOf(0))!
    expect(standingLine(0)).toContain(tier.label)
  })
})
