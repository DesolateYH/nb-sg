import { describe, it, expect } from 'vitest'
import { R8D2022, r8d2022Of, r8d2022Line, r8d2022Level, isR8D2022, r8d2022Ids } from '../shared/social/npcR8d2022'

describe('NPC 严谨风', () => {
  it('每人都有严谨风记录', () => {
    for (const key of Object.keys(R8D2022)) {
      const v = r8d2022Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2022Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2022)[0]
    const v = r8d2022Of(key)!
    v.text = '污染'
    expect(r8d2022Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2022Of(bad)).toBeNull()
      expect(r8d2022Line(bad)).toBe('')
      expect(r8d2022Level(bad)).toBe(0)
      expect(isR8D2022(bad)).toBe(false)
    }
  })

  it('r8d2022Ids 与表键一致', () => {
    expect(r8d2022Ids()).toEqual(Object.keys(R8D2022))
  })

  it('r8d2022Level / isR8D2022 一致', () => {
    for (const key of Object.keys(R8D2022)) expect(r8d2022Level(key)).toBe(r8d2022Of(key)!.level)
    const hit = Object.keys(R8D2022).find((k) => r8d2022Level(k) >= 2)!
    expect(isR8D2022(hit)).toBe(true)
    expect(isR8D2022('nope')).toBe(false)
  })

  it('r8d2022Line 含文字', () => {
    const key = Object.keys(R8D2022)[0]
    expect(r8d2022Line(key)).toContain(r8d2022Of(key)!.text)
  })
})
