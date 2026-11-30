import { describe, it, expect } from 'vitest'
import { R8D1707, r8d1707Of, r8d1707Line, r8d1707Level, isR8D1707, r8d1707Ids } from '../shared/social/npcR8d1707'

describe('NPC 坚毅品', () => {
  it('每人都有坚毅品记录', () => {
    for (const key of Object.keys(R8D1707)) {
      const v = r8d1707Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1707Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1707)[0]
    const v = r8d1707Of(key)!
    v.text = '污染'
    expect(r8d1707Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1707Of(bad)).toBeNull()
      expect(r8d1707Line(bad)).toBe('')
      expect(r8d1707Level(bad)).toBe(0)
      expect(isR8D1707(bad)).toBe(false)
    }
  })

  it('r8d1707Ids 与表键一致', () => {
    expect(r8d1707Ids()).toEqual(Object.keys(R8D1707))
  })

  it('r8d1707Level / isR8D1707 一致', () => {
    for (const key of Object.keys(R8D1707)) expect(r8d1707Level(key)).toBe(r8d1707Of(key)!.level)
    const hit = Object.keys(R8D1707).find((k) => r8d1707Level(k) >= 2)!
    expect(isR8D1707(hit)).toBe(true)
    expect(isR8D1707('nope')).toBe(false)
  })

  it('r8d1707Line 含文字', () => {
    const key = Object.keys(R8D1707)[0]
    expect(r8d1707Line(key)).toContain(r8d1707Of(key)!.text)
  })
})
