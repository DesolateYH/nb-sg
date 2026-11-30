import { describe, it, expect } from 'vitest'
import { R8D1912, r8d1912Of, r8d1912Line, r8d1912Level, isR8D1912, r8d1912Ids } from '../shared/social/npcR8d1912'

describe('NPC 镇定怀', () => {
  it('每人都有镇定怀记录', () => {
    for (const key of Object.keys(R8D1912)) {
      const v = r8d1912Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1912Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1912)[0]
    const v = r8d1912Of(key)!
    v.text = '污染'
    expect(r8d1912Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1912Of(bad)).toBeNull()
      expect(r8d1912Line(bad)).toBe('')
      expect(r8d1912Level(bad)).toBe(0)
      expect(isR8D1912(bad)).toBe(false)
    }
  })

  it('r8d1912Ids 与表键一致', () => {
    expect(r8d1912Ids()).toEqual(Object.keys(R8D1912))
  })

  it('r8d1912Level / isR8D1912 一致', () => {
    for (const key of Object.keys(R8D1912)) expect(r8d1912Level(key)).toBe(r8d1912Of(key)!.level)
    const hit = Object.keys(R8D1912).find((k) => r8d1912Level(k) >= 2)!
    expect(isR8D1912(hit)).toBe(true)
    expect(isR8D1912('nope')).toBe(false)
  })

  it('r8d1912Line 含文字', () => {
    const key = Object.keys(R8D1912)[0]
    expect(r8d1912Line(key)).toContain(r8d1912Of(key)!.text)
  })
})
