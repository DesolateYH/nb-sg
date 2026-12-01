import { describe, it, expect } from 'vitest'
import { R8D2295, r8d2295Of, r8d2295Line, r8d2295Level, isR8D2295, r8d2295Ids } from '../shared/social/npcR8d2295'

describe('NPC 大方态', () => {
  it('每人都有大方态记录', () => {
    for (const key of Object.keys(R8D2295)) {
      const v = r8d2295Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2295Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2295)[0]
    const v = r8d2295Of(key)!
    v.text = '污染'
    expect(r8d2295Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2295Of(bad)).toBeNull()
      expect(r8d2295Line(bad)).toBe('')
      expect(r8d2295Level(bad)).toBe(0)
      expect(isR8D2295(bad)).toBe(false)
    }
  })

  it('r8d2295Ids 与表键一致', () => {
    expect(r8d2295Ids()).toEqual(Object.keys(R8D2295))
  })

  it('r8d2295Level / isR8D2295 一致', () => {
    for (const key of Object.keys(R8D2295)) expect(r8d2295Level(key)).toBe(r8d2295Of(key)!.level)
    const hit = Object.keys(R8D2295).find((k) => r8d2295Level(k) >= 5)!
    expect(isR8D2295(hit)).toBe(true)
    expect(isR8D2295('nope')).toBe(false)
  })

  it('r8d2295Line 含文字', () => {
    const key = Object.keys(R8D2295)[0]
    expect(r8d2295Line(key)).toContain(r8d2295Of(key)!.text)
  })
})
