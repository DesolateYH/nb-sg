import { describe, it, expect } from 'vitest'
import { AMIABLES, amiableOf, amiableLine, amiableLevel, isAmiable, amiableIds } from '../shared/social/npcAmiable'

describe('NPC 和气', () => {
  it('每人都有和气记录', () => {
    for (const key of Object.keys(AMIABLES)) {
      const v = amiableOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('amiableOf 返回副本，未知给 null', () => {
    const key = Object.keys(AMIABLES)[0]
    const v = amiableOf(key)!
    v.text = '污染'
    expect(amiableOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(amiableOf(bad)).toBeNull()
      expect(amiableLine(bad)).toBe('')
      expect(amiableLevel(bad)).toBe(0)
      expect(isAmiable(bad)).toBe(false)
    }
  })

  it('amiableIds 与表键一致', () => {
    expect(amiableIds()).toEqual(Object.keys(AMIABLES))
  })

  it('amiableLevel / isAmiable 一致', () => {
    for (const key of Object.keys(AMIABLES)) expect(amiableLevel(key)).toBe(amiableOf(key)!.level)
    const hit = Object.keys(AMIABLES).find((k) => amiableLevel(k) >= 7)!
    expect(isAmiable(hit)).toBe(true)
    expect(isAmiable('nope')).toBe(false)
  })

  it('amiableLine 含文字', () => {
    const key = Object.keys(AMIABLES)[0]
    expect(amiableLine(key)).toContain(amiableOf(key)!.text)
  })
})
