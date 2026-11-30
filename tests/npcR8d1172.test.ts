import { describe, it, expect } from 'vitest'
import { R8D1172, r8d1172Of, r8d1172Line, r8d1172Level, isR8D1172, r8d1172Ids } from '../shared/social/npcR8d1172'

describe('NPC 豪爽情', () => {
  it('每人都有豪爽情记录', () => {
    for (const key of Object.keys(R8D1172)) {
      const v = r8d1172Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1172Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1172)[0]
    const v = r8d1172Of(key)!
    v.text = '污染'
    expect(r8d1172Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1172Of(bad)).toBeNull()
      expect(r8d1172Line(bad)).toBe('')
      expect(r8d1172Level(bad)).toBe(0)
      expect(isR8D1172(bad)).toBe(false)
    }
  })

  it('r8d1172Ids 与表键一致', () => {
    expect(r8d1172Ids()).toEqual(Object.keys(R8D1172))
  })

  it('r8d1172Level / isR8D1172 一致', () => {
    for (const key of Object.keys(R8D1172)) expect(r8d1172Level(key)).toBe(r8d1172Of(key)!.level)
    const hit = Object.keys(R8D1172).find((k) => r8d1172Level(k) >= 2)!
    expect(isR8D1172(hit)).toBe(true)
    expect(isR8D1172('nope')).toBe(false)
  })

  it('r8d1172Line 含文字', () => {
    const key = Object.keys(R8D1172)[0]
    expect(r8d1172Line(key)).toContain(r8d1172Of(key)!.text)
  })
})
