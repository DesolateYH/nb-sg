import { describe, it, expect } from 'vitest'
import { R8D1931, r8d1931Of, r8d1931Line, r8d1931Level, isR8D1931, r8d1931Ids } from '../shared/social/npcR8d1931'

describe('NPC 热忱怀', () => {
  it('每人都有热忱怀记录', () => {
    for (const key of Object.keys(R8D1931)) {
      const v = r8d1931Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1931Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1931)[0]
    const v = r8d1931Of(key)!
    v.text = '污染'
    expect(r8d1931Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1931Of(bad)).toBeNull()
      expect(r8d1931Line(bad)).toBe('')
      expect(r8d1931Level(bad)).toBe(0)
      expect(isR8D1931(bad)).toBe(false)
    }
  })

  it('r8d1931Ids 与表键一致', () => {
    expect(r8d1931Ids()).toEqual(Object.keys(R8D1931))
  })

  it('r8d1931Level / isR8D1931 一致', () => {
    for (const key of Object.keys(R8D1931)) expect(r8d1931Level(key)).toBe(r8d1931Of(key)!.level)
    const hit = Object.keys(R8D1931).find((k) => r8d1931Level(k) >= 1)!
    expect(isR8D1931(hit)).toBe(true)
    expect(isR8D1931('nope')).toBe(false)
  })

  it('r8d1931Line 含文字', () => {
    const key = Object.keys(R8D1931)[0]
    expect(r8d1931Line(key)).toContain(r8d1931Of(key)!.text)
  })
})
