import { describe, it, expect } from 'vitest'
import { R8D1930, r8d1930Of, r8d1930Line, r8d1930Level, isR8D1930, r8d1930Ids } from '../shared/social/npcR8d1930'

describe('NPC 诚恳怀', () => {
  it('每人都有诚恳怀记录', () => {
    for (const key of Object.keys(R8D1930)) {
      const v = r8d1930Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1930Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1930)[0]
    const v = r8d1930Of(key)!
    v.text = '污染'
    expect(r8d1930Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1930Of(bad)).toBeNull()
      expect(r8d1930Line(bad)).toBe('')
      expect(r8d1930Level(bad)).toBe(0)
      expect(isR8D1930(bad)).toBe(false)
    }
  })

  it('r8d1930Ids 与表键一致', () => {
    expect(r8d1930Ids()).toEqual(Object.keys(R8D1930))
  })

  it('r8d1930Level / isR8D1930 一致', () => {
    for (const key of Object.keys(R8D1930)) expect(r8d1930Level(key)).toBe(r8d1930Of(key)!.level)
    const hit = Object.keys(R8D1930).find((k) => r8d1930Level(k) >= 5)!
    expect(isR8D1930(hit)).toBe(true)
    expect(isR8D1930('nope')).toBe(false)
  })

  it('r8d1930Line 含文字', () => {
    const key = Object.keys(R8D1930)[0]
    expect(r8d1930Line(key)).toContain(r8d1930Of(key)!.text)
  })
})
