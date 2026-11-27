import { describe, it, expect } from 'vitest'
import { TRUSTINGS, trustingOf, trustingLine, trustingLevel, isTrustingType, trustingIds } from '../shared/social/npcTrusting'

describe('NPC 轻信', () => {
  it('每人都有轻信记录', () => {
    for (const key of Object.keys(TRUSTINGS)) {
      const v = trustingOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('trustingOf 返回副本，未知给 null', () => {
    const key = Object.keys(TRUSTINGS)[0]
    const v = trustingOf(key)!
    v.text = '污染'
    expect(trustingOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(trustingOf(bad)).toBeNull()
      expect(trustingLine(bad)).toBe('')
      expect(trustingLevel(bad)).toBe(0)
      expect(isTrustingType(bad)).toBe(false)
    }
  })

  it('trustingIds 与表键一致', () => {
    expect(trustingIds()).toEqual(Object.keys(TRUSTINGS))
  })

  it('trustingLevel / isTrustingType 一致', () => {
    for (const key of Object.keys(TRUSTINGS)) expect(trustingLevel(key)).toBe(trustingOf(key)!.level)
    const hit = Object.keys(TRUSTINGS).find((k) => trustingLevel(k) >= 6)!
    expect(isTrustingType(hit)).toBe(true)
    expect(isTrustingType('nope')).toBe(false)
  })

  it('trustingLine 含文字', () => {
    const key = Object.keys(TRUSTINGS)[0]
    expect(trustingLine(key)).toContain(trustingOf(key)!.text)
  })
})
