import { describe, it, expect } from 'vitest'
import { DUTIFULS, dutifulOf, dutifulLine, dutifulLevel, isDutiful, dutifulIds } from '../shared/social/npcDutiful'

describe('NPC 尽责', () => {
  it('每人都有尽责记录', () => {
    for (const key of Object.keys(DUTIFULS)) {
      const v = dutifulOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('dutifulOf 返回副本，未知给 null', () => {
    const key = Object.keys(DUTIFULS)[0]
    const v = dutifulOf(key)!
    v.text = '污染'
    expect(dutifulOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(dutifulOf(bad)).toBeNull()
      expect(dutifulLine(bad)).toBe('')
      expect(dutifulLevel(bad)).toBe(0)
      expect(isDutiful(bad)).toBe(false)
    }
  })

  it('dutifulIds 与表键一致', () => {
    expect(dutifulIds()).toEqual(Object.keys(DUTIFULS))
  })

  it('dutifulLevel / isDutiful 一致', () => {
    for (const key of Object.keys(DUTIFULS)) expect(dutifulLevel(key)).toBe(dutifulOf(key)!.level)
    const hit = Object.keys(DUTIFULS).find((k) => dutifulLevel(k) >= 7)!
    expect(isDutiful(hit)).toBe(true)
    expect(isDutiful('nope')).toBe(false)
  })

  it('dutifulLine 含文字', () => {
    const key = Object.keys(DUTIFULS)[0]
    expect(dutifulLine(key)).toContain(dutifulOf(key)!.text)
  })
})
