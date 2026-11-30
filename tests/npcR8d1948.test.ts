import { describe, it, expect } from 'vitest'
import { R8D1948, r8d1948Of, r8d1948Line, r8d1948Level, isR8D1948, r8d1948Ids } from '../shared/social/npcR8d1948'

describe('NPC 老练怀', () => {
  it('每人都有老练怀记录', () => {
    for (const key of Object.keys(R8D1948)) {
      const v = r8d1948Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1948Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1948)[0]
    const v = r8d1948Of(key)!
    v.text = '污染'
    expect(r8d1948Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1948Of(bad)).toBeNull()
      expect(r8d1948Line(bad)).toBe('')
      expect(r8d1948Level(bad)).toBe(0)
      expect(isR8D1948(bad)).toBe(false)
    }
  })

  it('r8d1948Ids 与表键一致', () => {
    expect(r8d1948Ids()).toEqual(Object.keys(R8D1948))
  })

  it('r8d1948Level / isR8D1948 一致', () => {
    for (const key of Object.keys(R8D1948)) expect(r8d1948Level(key)).toBe(r8d1948Of(key)!.level)
    const hit = Object.keys(R8D1948).find((k) => r8d1948Level(k) >= 3)!
    expect(isR8D1948(hit)).toBe(true)
    expect(isR8D1948('nope')).toBe(false)
  })

  it('r8d1948Line 含文字', () => {
    const key = Object.keys(R8D1948)[0]
    expect(r8d1948Line(key)).toContain(r8d1948Of(key)!.text)
  })
})
