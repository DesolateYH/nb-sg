import { describe, it, expect } from 'vitest'
import { R8D1614, r8d1614Of, r8d1614Line, r8d1614Level, isR8D1614, r8d1614Ids } from '../shared/social/npcR8d1614'

describe('NPC 决绝识', () => {
  it('每人都有决绝识记录', () => {
    for (const key of Object.keys(R8D1614)) {
      const v = r8d1614Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1614Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1614)[0]
    const v = r8d1614Of(key)!
    v.text = '污染'
    expect(r8d1614Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1614Of(bad)).toBeNull()
      expect(r8d1614Line(bad)).toBe('')
      expect(r8d1614Level(bad)).toBe(0)
      expect(isR8D1614(bad)).toBe(false)
    }
  })

  it('r8d1614Ids 与表键一致', () => {
    expect(r8d1614Ids()).toEqual(Object.keys(R8D1614))
  })

  it('r8d1614Level / isR8D1614 一致', () => {
    for (const key of Object.keys(R8D1614)) expect(r8d1614Level(key)).toBe(r8d1614Of(key)!.level)
    const hit = Object.keys(R8D1614).find((k) => r8d1614Level(k) >= 4)!
    expect(isR8D1614(hit)).toBe(true)
    expect(isR8D1614('nope')).toBe(false)
  })

  it('r8d1614Line 含文字', () => {
    const key = Object.keys(R8D1614)[0]
    expect(r8d1614Line(key)).toContain(r8d1614Of(key)!.text)
  })
})
