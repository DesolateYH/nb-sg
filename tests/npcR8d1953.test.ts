import { describe, it, expect } from 'vitest'
import { R8D1953, r8d1953Of, r8d1953Line, r8d1953Level, isR8D1953, r8d1953Ids } from '../shared/social/npcR8d1953'

describe('NPC 刚直怀', () => {
  it('每人都有刚直怀记录', () => {
    for (const key of Object.keys(R8D1953)) {
      const v = r8d1953Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1953Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1953)[0]
    const v = r8d1953Of(key)!
    v.text = '污染'
    expect(r8d1953Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1953Of(bad)).toBeNull()
      expect(r8d1953Line(bad)).toBe('')
      expect(r8d1953Level(bad)).toBe(0)
      expect(isR8D1953(bad)).toBe(false)
    }
  })

  it('r8d1953Ids 与表键一致', () => {
    expect(r8d1953Ids()).toEqual(Object.keys(R8D1953))
  })

  it('r8d1953Level / isR8D1953 一致', () => {
    for (const key of Object.keys(R8D1953)) expect(r8d1953Level(key)).toBe(r8d1953Of(key)!.level)
    const hit = Object.keys(R8D1953).find((k) => r8d1953Level(k) >= 3)!
    expect(isR8D1953(hit)).toBe(true)
    expect(isR8D1953('nope')).toBe(false)
  })

  it('r8d1953Line 含文字', () => {
    const key = Object.keys(R8D1953)[0]
    expect(r8d1953Line(key)).toContain(r8d1953Of(key)!.text)
  })
})
