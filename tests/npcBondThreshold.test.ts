import { describe, it, expect } from 'vitest'
import {
  THRESHOLDS, thresholdOf, isReached, thresholdLine, featureIds, nextThreshold,
} from '../shared/social/npcBondThreshold'

describe('羁绊阈值', () => {
  it('阈值表非空，门槛为正整数', () => {
    expect(Object.keys(THRESHOLDS).length).toBeGreaterThan(0)
    for (const v of Object.values(THRESHOLDS)) {
      expect(Number.isInteger(v)).toBe(true)
      expect(v).toBeGreaterThan(0)
    }
  })

  it('thresholdOf 按功能取，未知给 0', () => {
    const id = featureIds()[0]
    expect(thresholdOf(id)).toBe(THRESHOLDS[id])
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(thresholdOf(bad)).toBe(0)
      expect(thresholdLine(bad)).toBe('')
      expect(isReached(bad, 100)).toBe(false)
    }
  })

  it('isReached 羁绊够才达标', () => {
    const id = featureIds()[0]
    expect(isReached(id, THRESHOLDS[id])).toBe(true)
    expect(isReached(id, THRESHOLDS[id] - 1)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(isReached(id, bad)).toBe(false)
    }
  })

  it('featureIds 列全部功能', () => {
    expect(featureIds().length).toBe(Object.keys(THRESHOLDS).length)
  })

  it('nextThreshold 给下一档，已全达给 null', () => {
    expect(nextThreshold(0)).not.toBeNull()
    expect(nextThreshold(100000)).toBeNull()
    expect(thresholdLine(featureIds()[0])).toContain(String(THRESHOLDS[featureIds()[0]]))
  })
})
