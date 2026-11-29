import { describe, it, expect } from 'vitest'
import { R8D0937, r8d0937Of, r8d0937Line, r8d0937Level, isR8D0937, r8d0937Ids } from '../shared/social/npcR8d0937'

describe('NPC 宽容锋', () => {
  it('每人都有宽容锋记录', () => {
    for (const key of Object.keys(R8D0937)) {
      const v = r8d0937Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0937Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0937)[0]
    const v = r8d0937Of(key)!
    v.text = '污染'
    expect(r8d0937Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0937Of(bad)).toBeNull()
      expect(r8d0937Line(bad)).toBe('')
      expect(r8d0937Level(bad)).toBe(0)
      expect(isR8D0937(bad)).toBe(false)
    }
  })

  it('r8d0937Ids 与表键一致', () => {
    expect(r8d0937Ids()).toEqual(Object.keys(R8D0937))
  })

  it('r8d0937Level / isR8D0937 一致', () => {
    for (const key of Object.keys(R8D0937)) expect(r8d0937Level(key)).toBe(r8d0937Of(key)!.level)
    const hit = Object.keys(R8D0937).find((k) => r8d0937Level(k) >= 2)!
    expect(isR8D0937(hit)).toBe(true)
    expect(isR8D0937('nope')).toBe(false)
  })

  it('r8d0937Line 含文字', () => {
    const key = Object.keys(R8D0937)[0]
    expect(r8d0937Line(key)).toContain(r8d0937Of(key)!.text)
  })
})
