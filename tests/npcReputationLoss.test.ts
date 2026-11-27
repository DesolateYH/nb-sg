import { describe, it, expect } from 'vitest'
import {
  LOSSES, lossOf, repPenalty, lossLine, isLossAction, lossActions,
} from '../shared/social/npcReputationLoss'

describe('声望损失', () => {
  it('扣声望行为表非空，扣量为负整数', () => {
    expect(Object.keys(LOSSES).length).toBeGreaterThan(0)
    for (const v of Object.values(LOSSES)) {
      expect(Number.isInteger(v)).toBe(true)
      expect(v).toBeLessThan(0)
    }
  })

  it('lossOf 按行为取，未知给 0', () => {
    const action = lossActions()[0]
    expect(lossOf(action)).toBe(LOSSES[action])
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(lossOf(bad)).toBe(0)
      expect(lossLine(bad)).toBe('')
      expect(isLossAction(bad)).toBe(false)
      expect(repPenalty(bad, 100)).toBe(100)
    }
  })

  it('repPenalty 从当前声望扣除，不低于 0', () => {
    const a = lossActions()[0]
    expect(repPenalty(a, 100)).toBe(100 + LOSSES[a])
    expect(repPenalty(a, 0)).toBe(0)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(repPenalty(a, bad)).toBe(0)
    }
  })

  it('lossActions 列全部行为', () => {
    for (const a of lossActions()) expect(isLossAction(a)).toBe(true)
  })

  it('lossLine 含行为与扣量', () => {
    const a = lossActions()[0]
    expect(lossLine(a)).toContain(a)
    expect(lossLine(a)).toContain(String(Math.abs(LOSSES[a])))
  })
})
