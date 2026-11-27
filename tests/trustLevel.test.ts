import { describe, it, expect } from 'vitest'
import {
  TRUST_LEVELS, trustScoreOf, trustLevelOf, trustLine, canShareSecret, trustOf,
} from '../shared/relation/trustLevel'

const input = (gifts: number, secrets: number, feud: number) => ({ gifts, secrets, feud })

describe('信任阶段', () => {
  it('信任档含戒备到托付，门槛递增', () => {
    expect(TRUST_LEVELS.length).toBeGreaterThanOrEqual(4)
    for (let i = 1; i < TRUST_LEVELS.length; i++) {
      expect(TRUST_LEVELS[i].min).toBeGreaterThan(TRUST_LEVELS[i - 1].min)
    }
  })

  it('trustScoreOf 三路加权求和，坏值归零', () => {
    expect(trustScoreOf(input(0, 0, 0))).toBe(0)
    expect(trustScoreOf(input(10, 2, 1))).toBeGreaterThan(trustScoreOf(input(0, 0, 0)))
    for (const bad of [NaN, -1, Infinity, 1.5, 'x', null] as any[]) {
      expect(trustScoreOf(input(bad, bad, bad))).toBe(0)
    }
  })

  it('trustLevelOf 按分数落档', () => {
    expect(trustLevelOf(input(0, 0, 0))).toBe(TRUST_LEVELS[0].id)
    expect(trustLevelOf(input(100, 10, 10))).toBe(TRUST_LEVELS[TRUST_LEVELS.length - 1].id)
    expect(trustOf(input(0, 0, 0))).toBe(trustLevelOf(input(0, 0, 0)))
  })

  it('canShareSecret 只认高信任档', () => {
    expect(canShareSecret(input(100, 10, 10))).toBe(true)
    expect(canShareSecret(input(0, 0, 0))).toBe(false)
  })

  it('trustLine 含档名与分数', () => {
    const line = trustLine(input(10, 2, 1))
    expect(line.length).toBeGreaterThan(0)
    expect(trustLine(input(0, 0, 0))).toContain(TRUST_LEVELS[0].label)
  })
})
