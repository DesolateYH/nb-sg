import { describe, it, expect } from 'vitest'
import { R8D1927, r8d1927Of, r8d1927Line, r8d1927Level, isR8D1927, r8d1927Ids } from '../shared/social/npcR8d1927'

describe('NPC 稳重怀', () => {
  it('每人都有稳重怀记录', () => {
    for (const key of Object.keys(R8D1927)) {
      const v = r8d1927Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1927Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1927)[0]
    const v = r8d1927Of(key)!
    v.text = '污染'
    expect(r8d1927Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1927Of(bad)).toBeNull()
      expect(r8d1927Line(bad)).toBe('')
      expect(r8d1927Level(bad)).toBe(0)
      expect(isR8D1927(bad)).toBe(false)
    }
  })

  it('r8d1927Ids 与表键一致', () => {
    expect(r8d1927Ids()).toEqual(Object.keys(R8D1927))
  })

  it('r8d1927Level / isR8D1927 一致', () => {
    for (const key of Object.keys(R8D1927)) expect(r8d1927Level(key)).toBe(r8d1927Of(key)!.level)
    const hit = Object.keys(R8D1927).find((k) => r8d1927Level(k) >= 2)!
    expect(isR8D1927(hit)).toBe(true)
    expect(isR8D1927('nope')).toBe(false)
  })

  it('r8d1927Line 含文字', () => {
    const key = Object.keys(R8D1927)[0]
    expect(r8d1927Line(key)).toContain(r8d1927Of(key)!.text)
  })
})
