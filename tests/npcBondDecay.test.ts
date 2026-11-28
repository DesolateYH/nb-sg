import { describe, it, expect } from 'vitest'
import {
  DECAY, decayedBond, decayRate, decayLine, isFaded, decayPeriod,
} from '../shared/npc/npcBondDecay'

describe('羁绊衰减', () => {
  it('衰减参数为正整数', () => {
    expect(decayPeriod()).toBe(DECAY.period)
    expect(DECAY.period).toBeGreaterThan(0)
    expect(DECAY.amount).toBeGreaterThan(0)
  })

  it('decayedBond 随时间下降但不低于 0', () => {
    expect(decayedBond(100, 0)).toBe(100)
    expect(decayedBond(100, DECAY.period)).toBeLessThan(100)
    expect(decayedBond(100, DECAY.period * 1000)).toBe(0)
    expect(decayedBond(100, NaN)).toBe(100)
    expect(decayedBond(100, -1)).toBe(100)
    expect(decayedBond(NaN, 10)).toBe(0)
  })

  it('decayRate 是每期衰减量', () => {
    expect(decayRate()).toBe(DECAY.amount)
  })

  it('isFaded 只认衰减到 0', () => {
    expect(isFaded(decayedBond(5, DECAY.period * 100))).toBe(true)
    expect(isFaded(100)).toBe(false)
    expect(isFaded(NaN)).toBe(true)
  })

  it('decayLine 含当前羁绊', () => {
    expect(decayLine(50, 0)).toContain('50')
    expect(decayLine(NaN, 0).length).toBeGreaterThan(0)
  })
})
