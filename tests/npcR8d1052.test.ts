import { describe, it, expect } from 'vitest'
import { R8D1052, r8d1052Of, r8d1052Line, r8d1052Level, isR8D1052, r8d1052Ids } from '../shared/social/npcR8d1052'

describe('NPC 耿直志', () => {
  it('每人都有耿直志记录', () => {
    for (const key of Object.keys(R8D1052)) {
      const v = r8d1052Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1052Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1052)[0]
    const v = r8d1052Of(key)!
    v.text = '污染'
    expect(r8d1052Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1052Of(bad)).toBeNull()
      expect(r8d1052Line(bad)).toBe('')
      expect(r8d1052Level(bad)).toBe(0)
      expect(isR8D1052(bad)).toBe(false)
    }
  })

  it('r8d1052Ids 与表键一致', () => {
    expect(r8d1052Ids()).toEqual(Object.keys(R8D1052))
  })

  it('r8d1052Level / isR8D1052 一致', () => {
    for (const key of Object.keys(R8D1052)) expect(r8d1052Level(key)).toBe(r8d1052Of(key)!.level)
    const hit = Object.keys(R8D1052).find((k) => r8d1052Level(k) >= 2)!
    expect(isR8D1052(hit)).toBe(true)
    expect(isR8D1052('nope')).toBe(false)
  })

  it('r8d1052Line 含文字', () => {
    const key = Object.keys(R8D1052)[0]
    expect(r8d1052Line(key)).toContain(r8d1052Of(key)!.text)
  })
})
