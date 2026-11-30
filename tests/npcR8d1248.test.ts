import { describe, it, expect } from 'vitest'
import { R8D1248, r8d1248Of, r8d1248Line, r8d1248Level, isR8D1248, r8d1248Ids } from '../shared/social/npcR8d1248'

describe('NPC 老练意', () => {
  it('每人都有老练意记录', () => {
    for (const key of Object.keys(R8D1248)) {
      const v = r8d1248Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1248Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1248)[0]
    const v = r8d1248Of(key)!
    v.text = '污染'
    expect(r8d1248Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1248Of(bad)).toBeNull()
      expect(r8d1248Line(bad)).toBe('')
      expect(r8d1248Level(bad)).toBe(0)
      expect(isR8D1248(bad)).toBe(false)
    }
  })

  it('r8d1248Ids 与表键一致', () => {
    expect(r8d1248Ids()).toEqual(Object.keys(R8D1248))
  })

  it('r8d1248Level / isR8D1248 一致', () => {
    for (const key of Object.keys(R8D1248)) expect(r8d1248Level(key)).toBe(r8d1248Of(key)!.level)
    const hit = Object.keys(R8D1248).find((k) => r8d1248Level(k) >= 3)!
    expect(isR8D1248(hit)).toBe(true)
    expect(isR8D1248('nope')).toBe(false)
  })

  it('r8d1248Line 含文字', () => {
    const key = Object.keys(R8D1248)[0]
    expect(r8d1248Line(key)).toContain(r8d1248Of(key)!.text)
  })
})
