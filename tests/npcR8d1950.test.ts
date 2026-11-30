import { describe, it, expect } from 'vitest'
import { R8D1950, r8d1950Of, r8d1950Line, r8d1950Level, isR8D1950, r8d1950Ids } from '../shared/social/npcR8d1950'

describe('NPC 世故怀', () => {
  it('每人都有世故怀记录', () => {
    for (const key of Object.keys(R8D1950)) {
      const v = r8d1950Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1950Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1950)[0]
    const v = r8d1950Of(key)!
    v.text = '污染'
    expect(r8d1950Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1950Of(bad)).toBeNull()
      expect(r8d1950Line(bad)).toBe('')
      expect(r8d1950Level(bad)).toBe(0)
      expect(isR8D1950(bad)).toBe(false)
    }
  })

  it('r8d1950Ids 与表键一致', () => {
    expect(r8d1950Ids()).toEqual(Object.keys(R8D1950))
  })

  it('r8d1950Level / isR8D1950 一致', () => {
    for (const key of Object.keys(R8D1950)) expect(r8d1950Level(key)).toBe(r8d1950Of(key)!.level)
    const hit = Object.keys(R8D1950).find((k) => r8d1950Level(k) >= 5)!
    expect(isR8D1950(hit)).toBe(true)
    expect(isR8D1950('nope')).toBe(false)
  })

  it('r8d1950Line 含文字', () => {
    const key = Object.keys(R8D1950)[0]
    expect(r8d1950Line(key)).toContain(r8d1950Of(key)!.text)
  })
})
