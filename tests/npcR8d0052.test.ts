import { describe, it, expect } from 'vitest'
import { R8D0052, r8d0052Of, r8d0052Line, r8d0052Level, isR8D0052, r8d0052Ids } from '../shared/social/npcR8d0052'

describe('NPC 耿直度', () => {
  it('每人都有耿直度记录', () => {
    for (const key of Object.keys(R8D0052)) {
      const v = r8d0052Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0052Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0052)[0]
    const v = r8d0052Of(key)!
    v.text = '污染'
    expect(r8d0052Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0052Of(bad)).toBeNull()
      expect(r8d0052Line(bad)).toBe('')
      expect(r8d0052Level(bad)).toBe(0)
      expect(isR8D0052(bad)).toBe(false)
    }
  })

  it('r8d0052Ids 与表键一致', () => {
    expect(r8d0052Ids()).toEqual(Object.keys(R8D0052))
  })

  it('r8d0052Level / isR8D0052 一致', () => {
    for (const key of Object.keys(R8D0052)) expect(r8d0052Level(key)).toBe(r8d0052Of(key)!.level)
    const hit = Object.keys(R8D0052).find((k) => r8d0052Level(k) >= 2)!
    expect(isR8D0052(hit)).toBe(true)
    expect(isR8D0052('nope')).toBe(false)
  })

  it('r8d0052Line 含文字', () => {
    const key = Object.keys(R8D0052)[0]
    expect(r8d0052Line(key)).toContain(r8d0052Of(key)!.text)
  })
})
