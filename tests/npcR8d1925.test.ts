import { describe, it, expect } from 'vitest'
import { R8D1925, r8d1925Of, r8d1925Line, r8d1925Level, isR8D1925, r8d1925Ids } from '../shared/social/npcR8d1925'

describe('NPC 耐心怀', () => {
  it('每人都有耐心怀记录', () => {
    for (const key of Object.keys(R8D1925)) {
      const v = r8d1925Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1925Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1925)[0]
    const v = r8d1925Of(key)!
    v.text = '污染'
    expect(r8d1925Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1925Of(bad)).toBeNull()
      expect(r8d1925Line(bad)).toBe('')
      expect(r8d1925Level(bad)).toBe(0)
      expect(isR8D1925(bad)).toBe(false)
    }
  })

  it('r8d1925Ids 与表键一致', () => {
    expect(r8d1925Ids()).toEqual(Object.keys(R8D1925))
  })

  it('r8d1925Level / isR8D1925 一致', () => {
    for (const key of Object.keys(R8D1925)) expect(r8d1925Level(key)).toBe(r8d1925Of(key)!.level)
    const hit = Object.keys(R8D1925).find((k) => r8d1925Level(k) >= 5)!
    expect(isR8D1925(hit)).toBe(true)
    expect(isR8D1925('nope')).toBe(false)
  })

  it('r8d1925Line 含文字', () => {
    const key = Object.keys(R8D1925)[0]
    expect(r8d1925Line(key)).toContain(r8d1925Of(key)!.text)
  })
})
