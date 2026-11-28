import { describe, it, expect } from 'vitest'
import { R8D0172, r8d0172Of, r8d0172Line, r8d0172Level, isR8D0172, r8d0172Ids } from '../shared/social/npcR8d0172'

describe('NPC 豪爽感', () => {
  it('每人都有豪爽感记录', () => {
    for (const key of Object.keys(R8D0172)) {
      const v = r8d0172Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0172Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0172)[0]
    const v = r8d0172Of(key)!
    v.text = '污染'
    expect(r8d0172Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0172Of(bad)).toBeNull()
      expect(r8d0172Line(bad)).toBe('')
      expect(r8d0172Level(bad)).toBe(0)
      expect(isR8D0172(bad)).toBe(false)
    }
  })

  it('r8d0172Ids 与表键一致', () => {
    expect(r8d0172Ids()).toEqual(Object.keys(R8D0172))
  })

  it('r8d0172Level / isR8D0172 一致', () => {
    for (const key of Object.keys(R8D0172)) expect(r8d0172Level(key)).toBe(r8d0172Of(key)!.level)
    const hit = Object.keys(R8D0172).find((k) => r8d0172Level(k) >= 2)!
    expect(isR8D0172(hit)).toBe(true)
    expect(isR8D0172('nope')).toBe(false)
  })

  it('r8d0172Line 含文字', () => {
    const key = Object.keys(R8D0172)[0]
    expect(r8d0172Line(key)).toContain(r8d0172Of(key)!.text)
  })
})
