import { describe, it, expect } from 'vitest'
import { DULLSENSES, dullSenseOf, dullSenseLine, dullSenseLevel, isDullSense, dullSenseIds } from '../shared/social/npcDullSense'

describe('NPC 迟钝', () => {
  it('每人都有迟钝记录', () => {
    for (const key of Object.keys(DULLSENSES)) {
      const v = dullSenseOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('dullSenseOf 返回副本，未知给 null', () => {
    const key = Object.keys(DULLSENSES)[0]
    const v = dullSenseOf(key)!
    v.text = '污染'
    expect(dullSenseOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(dullSenseOf(bad)).toBeNull()
      expect(dullSenseLine(bad)).toBe('')
      expect(dullSenseLevel(bad)).toBe(0)
      expect(isDullSense(bad)).toBe(false)
    }
  })

  it('dullSenseIds 与表键一致', () => {
    expect(dullSenseIds()).toEqual(Object.keys(DULLSENSES))
  })

  it('dullSenseLevel / isDullSense 一致', () => {
    for (const key of Object.keys(DULLSENSES)) expect(dullSenseLevel(key)).toBe(dullSenseOf(key)!.level)
    const hit = Object.keys(DULLSENSES).find((k) => dullSenseLevel(k) >= 6)!
    expect(isDullSense(hit)).toBe(true)
    expect(isDullSense('nope')).toBe(false)
  })

  it('dullSenseLine 含文字', () => {
    const key = Object.keys(DULLSENSES)[0]
    expect(dullSenseLine(key)).toContain(dullSenseOf(key)!.text)
  })
})
