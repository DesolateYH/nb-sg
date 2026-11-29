import { describe, it, expect } from 'vitest'
import { R8D0614, r8d0614Of, r8d0614Line, r8d0614Level, isR8D0614, r8d0614Ids } from '../shared/social/npcR8d0614'

describe('NPC 决绝韵', () => {
  it('每人都有决绝韵记录', () => {
    for (const key of Object.keys(R8D0614)) {
      const v = r8d0614Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0614Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0614)[0]
    const v = r8d0614Of(key)!
    v.text = '污染'
    expect(r8d0614Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0614Of(bad)).toBeNull()
      expect(r8d0614Line(bad)).toBe('')
      expect(r8d0614Level(bad)).toBe(0)
      expect(isR8D0614(bad)).toBe(false)
    }
  })

  it('r8d0614Ids 与表键一致', () => {
    expect(r8d0614Ids()).toEqual(Object.keys(R8D0614))
  })

  it('r8d0614Level / isR8D0614 一致', () => {
    for (const key of Object.keys(R8D0614)) expect(r8d0614Level(key)).toBe(r8d0614Of(key)!.level)
    const hit = Object.keys(R8D0614).find((k) => r8d0614Level(k) >= 4)!
    expect(isR8D0614(hit)).toBe(true)
    expect(isR8D0614('nope')).toBe(false)
  })

  it('r8d0614Line 含文字', () => {
    const key = Object.keys(R8D0614)[0]
    expect(r8d0614Line(key)).toContain(r8d0614Of(key)!.text)
  })
})
