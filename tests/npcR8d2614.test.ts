import { describe, it, expect } from 'vitest'
import { R8D2614, r8d2614Of, r8d2614Line, r8d2614Level, isR8D2614, r8d2614Ids } from '../shared/social/npcR8d2614'

describe('NPC 决绝韧', () => {
  it('每人都有决绝韧记录', () => {
    for (const key of Object.keys(R8D2614)) {
      const v = r8d2614Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2614Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2614)[0]
    const v = r8d2614Of(key)!
    v.text = '污染'
    expect(r8d2614Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2614Of(bad)).toBeNull()
      expect(r8d2614Line(bad)).toBe('')
      expect(r8d2614Level(bad)).toBe(0)
      expect(isR8D2614(bad)).toBe(false)
    }
  })

  it('r8d2614Ids 与表键一致', () => {
    expect(r8d2614Ids()).toEqual(Object.keys(R8D2614))
  })

  it('r8d2614Level / isR8D2614 一致', () => {
    for (const key of Object.keys(R8D2614)) expect(r8d2614Level(key)).toBe(r8d2614Of(key)!.level)
    const hit = Object.keys(R8D2614).find((k) => r8d2614Level(k) >= 4)!
    expect(isR8D2614(hit)).toBe(true)
    expect(isR8D2614('nope')).toBe(false)
  })

  it('r8d2614Line 含文字', () => {
    const key = Object.keys(R8D2614)[0]
    expect(r8d2614Line(key)).toContain(r8d2614Of(key)!.text)
  })
})
