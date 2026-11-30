import { describe, it, expect } from 'vitest'
import { R8D1938, r8d1938Of, r8d1938Line, r8d1938Level, isR8D1938, r8d1938Ids } from '../shared/social/npcR8d1938'

describe('NPC 和善怀', () => {
  it('每人都有和善怀记录', () => {
    for (const key of Object.keys(R8D1938)) {
      const v = r8d1938Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1938Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1938)[0]
    const v = r8d1938Of(key)!
    v.text = '污染'
    expect(r8d1938Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1938Of(bad)).toBeNull()
      expect(r8d1938Line(bad)).toBe('')
      expect(r8d1938Level(bad)).toBe(0)
      expect(isR8D1938(bad)).toBe(false)
    }
  })

  it('r8d1938Ids 与表键一致', () => {
    expect(r8d1938Ids()).toEqual(Object.keys(R8D1938))
  })

  it('r8d1938Level / isR8D1938 一致', () => {
    for (const key of Object.keys(R8D1938)) expect(r8d1938Level(key)).toBe(r8d1938Of(key)!.level)
    const hit = Object.keys(R8D1938).find((k) => r8d1938Level(k) >= 3)!
    expect(isR8D1938(hit)).toBe(true)
    expect(isR8D1938('nope')).toBe(false)
  })

  it('r8d1938Line 含文字', () => {
    const key = Object.keys(R8D1938)[0]
    expect(r8d1938Line(key)).toContain(r8d1938Of(key)!.text)
  })
})
