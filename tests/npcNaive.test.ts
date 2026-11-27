import { describe, it, expect } from 'vitest'
import { NAIVES, naiveOf, naiveLine, naiveLevel, isNaive, naiveIds } from '../shared/social/npcNaive'

describe('NPC 天真', () => {
  it('每人都有天真记录', () => {
    for (const key of Object.keys(NAIVES)) {
      const v = naiveOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('naiveOf 返回副本，未知给 null', () => {
    const key = Object.keys(NAIVES)[0]
    const v = naiveOf(key)!
    v.text = '污染'
    expect(naiveOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(naiveOf(bad)).toBeNull()
      expect(naiveLine(bad)).toBe('')
      expect(naiveLevel(bad)).toBe(0)
      expect(isNaive(bad)).toBe(false)
    }
  })

  it('naiveIds 与表键一致', () => {
    expect(naiveIds()).toEqual(Object.keys(NAIVES))
  })

  it('naiveLevel / isNaive 一致', () => {
    for (const key of Object.keys(NAIVES)) expect(naiveLevel(key)).toBe(naiveOf(key)!.level)
    const hit = Object.keys(NAIVES).find((k) => naiveLevel(k) >= 7)!
    expect(isNaive(hit)).toBe(true)
    expect(isNaive('nope')).toBe(false)
  })

  it('naiveLine 含文字', () => {
    const key = Object.keys(NAIVES)[0]
    expect(naiveLine(key)).toContain(naiveOf(key)!.text)
  })
})
