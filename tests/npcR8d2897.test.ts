import { describe, it, expect } from 'vitest'
import { R8D2897, r8d2897Of, r8d2897Line, r8d2897Level, isR8D2897, r8d2897Ids } from '../shared/social/npcR8d2897'

describe('NPC 恒心肃', () => {
  it('每人都有恒心肃记录', () => {
    for (const key of Object.keys(R8D2897)) {
      const v = r8d2897Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2897Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2897)[0]
    const v = r8d2897Of(key)!
    v.text = '污染'
    expect(r8d2897Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2897Of(bad)).toBeNull()
      expect(r8d2897Line(bad)).toBe('')
      expect(r8d2897Level(bad)).toBe(0)
      expect(isR8D2897(bad)).toBe(false)
    }
  })

  it('r8d2897Ids 与表键一致', () => {
    expect(r8d2897Ids()).toEqual(Object.keys(R8D2897))
  })

  it('r8d2897Level / isR8D2897 一致', () => {
    for (const key of Object.keys(R8D2897)) expect(r8d2897Level(key)).toBe(r8d2897Of(key)!.level)
    const hit = Object.keys(R8D2897).find((k) => r8d2897Level(k) >= 2)!
    expect(isR8D2897(hit)).toBe(true)
    expect(isR8D2897('nope')).toBe(false)
  })

  it('r8d2897Line 含文字', () => {
    const key = Object.keys(R8D2897)[0]
    expect(r8d2897Line(key)).toContain(r8d2897Of(key)!.text)
  })
})
