import { describe, it, expect } from 'vitest'
import { ADMIRATIONS, admirationOf, admirationLine, admirationLevel, isAdmiring, admirationIds } from '../shared/social/npcAdmiration'

describe('NPC 钦佩', () => {
  it('每人都有钦佩记录', () => {
    for (const key of Object.keys(ADMIRATIONS)) {
      const v = admirationOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('admirationOf 返回副本，未知给 null', () => {
    const key = Object.keys(ADMIRATIONS)[0]
    const v = admirationOf(key)!
    v.text = '污染'
    expect(admirationOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(admirationOf(bad)).toBeNull()
      expect(admirationLine(bad)).toBe('')
      expect(admirationLevel(bad)).toBe(0)
      expect(isAdmiring(bad)).toBe(false)
    }
  })

  it('admirationIds 与表键一致', () => {
    expect(admirationIds()).toEqual(Object.keys(ADMIRATIONS))
  })

  it('admirationLevel / isAdmiring 一致', () => {
    for (const key of Object.keys(ADMIRATIONS)) expect(admirationLevel(key)).toBe(admirationOf(key)!.level)
    const hit = Object.keys(ADMIRATIONS).find((k) => admirationLevel(k) >= 7)!
    expect(isAdmiring(hit)).toBe(true)
    expect(isAdmiring('nope')).toBe(false)
  })

  it('admirationLine 含文字', () => {
    const key = Object.keys(ADMIRATIONS)[0]
    expect(admirationLine(key)).toContain(admirationOf(key)!.text)
  })
})
