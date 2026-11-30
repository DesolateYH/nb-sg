import { describe, it, expect } from 'vitest'
import { R8D1971, r8d1971Of, r8d1971Line, r8d1971Level, isR8D1971, r8d1971Ids } from '../shared/social/npcR8d1971'

describe('NPC 大胆怀', () => {
  it('每人都有大胆怀记录', () => {
    for (const key of Object.keys(R8D1971)) {
      const v = r8d1971Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1971Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1971)[0]
    const v = r8d1971Of(key)!
    v.text = '污染'
    expect(r8d1971Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1971Of(bad)).toBeNull()
      expect(r8d1971Line(bad)).toBe('')
      expect(r8d1971Level(bad)).toBe(0)
      expect(isR8D1971(bad)).toBe(false)
    }
  })

  it('r8d1971Ids 与表键一致', () => {
    expect(r8d1971Ids()).toEqual(Object.keys(R8D1971))
  })

  it('r8d1971Level / isR8D1971 一致', () => {
    for (const key of Object.keys(R8D1971)) expect(r8d1971Level(key)).toBe(r8d1971Of(key)!.level)
    const hit = Object.keys(R8D1971).find((k) => r8d1971Level(k) >= 1)!
    expect(isR8D1971(hit)).toBe(true)
    expect(isR8D1971('nope')).toBe(false)
  })

  it('r8d1971Line 含文字', () => {
    const key = Object.keys(R8D1971)[0]
    expect(r8d1971Line(key)).toContain(r8d1971Of(key)!.text)
  })
})
