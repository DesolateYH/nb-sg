import { describe, it, expect } from 'vitest'
import { R8D1556, r8d1556Of, r8d1556Line, r8d1556Level, isR8D1556, r8d1556Ids } from '../shared/social/npcR8d1556'

describe('NPC 仁厚见', () => {
  it('每人都有仁厚见记录', () => {
    for (const key of Object.keys(R8D1556)) {
      const v = r8d1556Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1556Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1556)[0]
    const v = r8d1556Of(key)!
    v.text = '污染'
    expect(r8d1556Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1556Of(bad)).toBeNull()
      expect(r8d1556Line(bad)).toBe('')
      expect(r8d1556Level(bad)).toBe(0)
      expect(isR8D1556(bad)).toBe(false)
    }
  })

  it('r8d1556Ids 与表键一致', () => {
    expect(r8d1556Ids()).toEqual(Object.keys(R8D1556))
  })

  it('r8d1556Level / isR8D1556 一致', () => {
    for (const key of Object.keys(R8D1556)) expect(r8d1556Level(key)).toBe(r8d1556Of(key)!.level)
    const hit = Object.keys(R8D1556).find((k) => r8d1556Level(k) >= 1)!
    expect(isR8D1556(hit)).toBe(true)
    expect(isR8D1556('nope')).toBe(false)
  })

  it('r8d1556Line 含文字', () => {
    const key = Object.keys(R8D1556)[0]
    expect(r8d1556Line(key)).toContain(r8d1556Of(key)!.text)
  })
})
