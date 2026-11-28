import { describe, it, expect } from 'vitest'
import { R8D0022, r8d0022Of, r8d0022Line, r8d0022Level, isR8D0022, r8d0022Ids } from '../shared/social/npcR8d0022'

describe('NPC 严谨度', () => {
  it('每人都有严谨度记录', () => {
    for (const key of Object.keys(R8D0022)) {
      const v = r8d0022Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0022Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0022)[0]
    const v = r8d0022Of(key)!
    v.text = '污染'
    expect(r8d0022Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0022Of(bad)).toBeNull()
      expect(r8d0022Line(bad)).toBe('')
      expect(r8d0022Level(bad)).toBe(0)
      expect(isR8D0022(bad)).toBe(false)
    }
  })

  it('r8d0022Ids 与表键一致', () => {
    expect(r8d0022Ids()).toEqual(Object.keys(R8D0022))
  })

  it('r8d0022Level / isR8D0022 一致', () => {
    for (const key of Object.keys(R8D0022)) expect(r8d0022Level(key)).toBe(r8d0022Of(key)!.level)
    const hit = Object.keys(R8D0022).find((k) => r8d0022Level(k) >= 2)!
    expect(isR8D0022(hit)).toBe(true)
    expect(isR8D0022('nope')).toBe(false)
  })

  it('r8d0022Line 含文字', () => {
    const key = Object.keys(R8D0022)[0]
    expect(r8d0022Line(key)).toContain(r8d0022Of(key)!.text)
  })
})
