import { describe, it, expect } from 'vitest'
import { duckGain } from '../client/audio/fade'

describe('duckGain 战斗时环境音动态让位', () => {
  it('没有战斗时环境音原样通过', () => {
    expect(duckGain(0.6, 0, 0.2)).toBeCloseTo(0.6, 6)
  })

  it('战斗拉满时压到地板，地板为 0 则完全静音', () => {
    expect(duckGain(0.6, 1, 0.2)).toBeCloseTo(0.12, 6)
    expect(duckGain(0.6, 1, 0)).toBe(0)
    expect(duckGain(0.6, 1, 1)).toBeCloseTo(0.6, 6)
  })

  it('战斗强度越大压得越狠，环境音越大结果越大', () => {
    let prev = Infinity
    for (let c = 0; c <= 1.0001; c += 0.05) {
      const v = duckGain(0.8, c, 0.25)
      expect(v).toBeLessThanOrEqual(prev)
      prev = v
    }
    expect(duckGain(0.9, 0.5, 0.25)).toBeGreaterThan(duckGain(0.3, 0.5, 0.25))
  })

  it('输入夹在 0..1：负值与超大值不会把增益推破界', () => {
    expect(duckGain(-2, 0, 0.2)).toBe(0)
    expect(duckGain(5, 0, 0.2)).toBe(1)
    for (const [a, c, f] of [[0.5, -1, 0.2], [0.5, 9, 0.2], [0.5, 0.5, -1], [0.5, 0.5, 7]]) {
      const v = duckGain(a, c, f)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
      expect(Number.isFinite(v)).toBe(true)
    }
  })

  it('非有限输入安全退化，结果始终是有限数', () => {
    expect(duckGain(Number.NaN, 0.5, 0.2)).toBe(0)
    expect(duckGain(0.5, Number.NaN, 0.2)).toBeCloseTo(0.5, 6)
    expect(duckGain(0.5, 0.5, Number.NaN)).toBeGreaterThanOrEqual(0)
  })
})
