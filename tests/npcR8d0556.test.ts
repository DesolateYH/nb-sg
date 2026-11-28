import { describe, it, expect } from 'vitest'
import { R8D0556, r8d0556Of, r8d0556Line, r8d0556Level, isR8D0556, r8d0556Ids } from '../shared/social/npcR8d0556'

describe('NPC 仁厚神', () => {
  it('每人都有仁厚神记录', () => {
    for (const key of Object.keys(R8D0556)) {
      const v = r8d0556Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0556Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0556)[0]
    const v = r8d0556Of(key)!
    v.text = '污染'
    expect(r8d0556Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0556Of(bad)).toBeNull()
      expect(r8d0556Line(bad)).toBe('')
      expect(r8d0556Level(bad)).toBe(0)
      expect(isR8D0556(bad)).toBe(false)
    }
  })

  it('r8d0556Ids 与表键一致', () => {
    expect(r8d0556Ids()).toEqual(Object.keys(R8D0556))
  })

  it('r8d0556Level / isR8D0556 一致', () => {
    for (const key of Object.keys(R8D0556)) expect(r8d0556Level(key)).toBe(r8d0556Of(key)!.level)
    const hit = Object.keys(R8D0556).find((k) => r8d0556Level(k) >= 1)!
    expect(isR8D0556(hit)).toBe(true)
    expect(isR8D0556('nope')).toBe(false)
  })

  it('r8d0556Line 含文字', () => {
    const key = Object.keys(R8D0556)[0]
    expect(r8d0556Line(key)).toContain(r8d0556Of(key)!.text)
  })
})
