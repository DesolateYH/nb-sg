import { describe, it, expect } from 'vitest'
import { R8D2290, r8d2290Of, r8d2290Line, r8d2290Level, isR8D2290, r8d2290Ids } from '../shared/social/npcR8d2290'

describe('NPC 守时态', () => {
  it('每人都有守时态记录', () => {
    for (const key of Object.keys(R8D2290)) {
      const v = r8d2290Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2290Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2290)[0]
    const v = r8d2290Of(key)!
    v.text = '污染'
    expect(r8d2290Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2290Of(bad)).toBeNull()
      expect(r8d2290Line(bad)).toBe('')
      expect(r8d2290Level(bad)).toBe(0)
      expect(isR8D2290(bad)).toBe(false)
    }
  })

  it('r8d2290Ids 与表键一致', () => {
    expect(r8d2290Ids()).toEqual(Object.keys(R8D2290))
  })

  it('r8d2290Level / isR8D2290 一致', () => {
    for (const key of Object.keys(R8D2290)) expect(r8d2290Level(key)).toBe(r8d2290Of(key)!.level)
    const hit = Object.keys(R8D2290).find((k) => r8d2290Level(k) >= 5)!
    expect(isR8D2290(hit)).toBe(true)
    expect(isR8D2290('nope')).toBe(false)
  })

  it('r8d2290Line 含文字', () => {
    const key = Object.keys(R8D2290)[0]
    expect(r8d2290Line(key)).toContain(r8d2290Of(key)!.text)
  })
})
