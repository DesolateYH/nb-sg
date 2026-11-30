import { describe, it, expect } from 'vitest'
import { R8D1022, r8d1022Of, r8d1022Line, r8d1022Level, isR8D1022, r8d1022Ids } from '../shared/social/npcR8d1022'

describe('NPC 严谨志', () => {
  it('每人都有严谨志记录', () => {
    for (const key of Object.keys(R8D1022)) {
      const v = r8d1022Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1022Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1022)[0]
    const v = r8d1022Of(key)!
    v.text = '污染'
    expect(r8d1022Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1022Of(bad)).toBeNull()
      expect(r8d1022Line(bad)).toBe('')
      expect(r8d1022Level(bad)).toBe(0)
      expect(isR8D1022(bad)).toBe(false)
    }
  })

  it('r8d1022Ids 与表键一致', () => {
    expect(r8d1022Ids()).toEqual(Object.keys(R8D1022))
  })

  it('r8d1022Level / isR8D1022 一致', () => {
    for (const key of Object.keys(R8D1022)) expect(r8d1022Level(key)).toBe(r8d1022Of(key)!.level)
    const hit = Object.keys(R8D1022).find((k) => r8d1022Level(k) >= 2)!
    expect(isR8D1022(hit)).toBe(true)
    expect(isR8D1022('nope')).toBe(false)
  })

  it('r8d1022Line 含文字', () => {
    const key = Object.keys(R8D1022)[0]
    expect(r8d1022Line(key)).toContain(r8d1022Of(key)!.text)
  })
})
