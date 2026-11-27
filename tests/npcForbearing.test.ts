import { describe, it, expect } from 'vitest'
import { FORBEARINGS, forbearingOf, forbearingLine, forbearingLevel, isForbearing, forbearingIds } from '../shared/social/npcForbearing'

describe('NPC 隐忍', () => {
  it('每人都有隐忍记录', () => {
    for (const key of Object.keys(FORBEARINGS)) {
      const v = forbearingOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('forbearingOf 返回副本，未知给 null', () => {
    const key = Object.keys(FORBEARINGS)[0]
    const v = forbearingOf(key)!
    v.text = '污染'
    expect(forbearingOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(forbearingOf(bad)).toBeNull()
      expect(forbearingLine(bad)).toBe('')
      expect(forbearingLevel(bad)).toBe(0)
      expect(isForbearing(bad)).toBe(false)
    }
  })

  it('forbearingIds 与表键一致', () => {
    expect(forbearingIds()).toEqual(Object.keys(FORBEARINGS))
  })

  it('forbearingLevel / isForbearing 一致', () => {
    for (const key of Object.keys(FORBEARINGS)) expect(forbearingLevel(key)).toBe(forbearingOf(key)!.level)
    const hit = Object.keys(FORBEARINGS).find((k) => forbearingLevel(k) >= 7)!
    expect(isForbearing(hit)).toBe(true)
    expect(isForbearing('nope')).toBe(false)
  })

  it('forbearingLine 含文字', () => {
    const key = Object.keys(FORBEARINGS)[0]
    expect(forbearingLine(key)).toContain(forbearingOf(key)!.text)
  })
})
