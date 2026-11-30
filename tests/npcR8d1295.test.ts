import { describe, it, expect } from 'vitest'
import { R8D1295, r8d1295Of, r8d1295Line, r8d1295Level, isR8D1295, r8d1295Ids } from '../shared/social/npcR8d1295'

describe('NPC 大方意', () => {
  it('每人都有大方意记录', () => {
    for (const key of Object.keys(R8D1295)) {
      const v = r8d1295Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1295Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1295)[0]
    const v = r8d1295Of(key)!
    v.text = '污染'
    expect(r8d1295Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1295Of(bad)).toBeNull()
      expect(r8d1295Line(bad)).toBe('')
      expect(r8d1295Level(bad)).toBe(0)
      expect(isR8D1295(bad)).toBe(false)
    }
  })

  it('r8d1295Ids 与表键一致', () => {
    expect(r8d1295Ids()).toEqual(Object.keys(R8D1295))
  })

  it('r8d1295Level / isR8D1295 一致', () => {
    for (const key of Object.keys(R8D1295)) expect(r8d1295Level(key)).toBe(r8d1295Of(key)!.level)
    const hit = Object.keys(R8D1295).find((k) => r8d1295Level(k) >= 5)!
    expect(isR8D1295(hit)).toBe(true)
    expect(isR8D1295('nope')).toBe(false)
  })

  it('r8d1295Line 含文字', () => {
    const key = Object.keys(R8D1295)[0]
    expect(r8d1295Line(key)).toContain(r8d1295Of(key)!.text)
  })
})
