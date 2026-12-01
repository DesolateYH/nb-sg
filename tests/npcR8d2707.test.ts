import { describe, it, expect } from 'vitest'
import { R8D2707, r8d2707Of, r8d2707Line, r8d2707Level, isR8D2707, r8d2707Ids } from '../shared/social/npcR8d2707'

describe('NPC 坚毅朗', () => {
  it('每人都有坚毅朗记录', () => {
    for (const key of Object.keys(R8D2707)) {
      const v = r8d2707Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2707Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2707)[0]
    const v = r8d2707Of(key)!
    v.text = '污染'
    expect(r8d2707Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2707Of(bad)).toBeNull()
      expect(r8d2707Line(bad)).toBe('')
      expect(r8d2707Level(bad)).toBe(0)
      expect(isR8D2707(bad)).toBe(false)
    }
  })

  it('r8d2707Ids 与表键一致', () => {
    expect(r8d2707Ids()).toEqual(Object.keys(R8D2707))
  })

  it('r8d2707Level / isR8D2707 一致', () => {
    for (const key of Object.keys(R8D2707)) expect(r8d2707Level(key)).toBe(r8d2707Of(key)!.level)
    const hit = Object.keys(R8D2707).find((k) => r8d2707Level(k) >= 2)!
    expect(isR8D2707(hit)).toBe(true)
    expect(isR8D2707('nope')).toBe(false)
  })

  it('r8d2707Line 含文字', () => {
    const key = Object.keys(R8D2707)[0]
    expect(r8d2707Line(key)).toContain(r8d2707Of(key)!.text)
  })
})
