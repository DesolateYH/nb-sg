import { describe, it, expect } from 'vitest'
import { SEDATES, sedateOf, sedateLine, sedateLevel, isSedate, sedateIds } from '../shared/social/npcSedate'

describe('NPC 安详', () => {
  it('每人都有安详记录', () => {
    for (const key of Object.keys(SEDATES)) {
      const v = sedateOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('sedateOf 返回副本，未知给 null', () => {
    const key = Object.keys(SEDATES)[0]
    const v = sedateOf(key)!
    v.text = '污染'
    expect(sedateOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(sedateOf(bad)).toBeNull()
      expect(sedateLine(bad)).toBe('')
      expect(sedateLevel(bad)).toBe(0)
      expect(isSedate(bad)).toBe(false)
    }
  })

  it('sedateIds 与表键一致', () => {
    expect(sedateIds()).toEqual(Object.keys(SEDATES))
  })

  it('sedateLevel / isSedate 一致', () => {
    for (const key of Object.keys(SEDATES)) expect(sedateLevel(key)).toBe(sedateOf(key)!.level)
    const hit = Object.keys(SEDATES).find((k) => sedateLevel(k) >= 6)!
    expect(isSedate(hit)).toBe(true)
    expect(isSedate('nope')).toBe(false)
  })

  it('sedateLine 含文字', () => {
    const key = Object.keys(SEDATES)[0]
    expect(sedateLine(key)).toContain(sedateOf(key)!.text)
  })
})
