import { describe, it, expect } from 'vitest'
import { R8D1231, r8d1231Of, r8d1231Line, r8d1231Level, isR8D1231, r8d1231Ids } from '../shared/social/npcR8d1231'

describe('NPC 热忱意', () => {
  it('每人都有热忱意记录', () => {
    for (const key of Object.keys(R8D1231)) {
      const v = r8d1231Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1231Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1231)[0]
    const v = r8d1231Of(key)!
    v.text = '污染'
    expect(r8d1231Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1231Of(bad)).toBeNull()
      expect(r8d1231Line(bad)).toBe('')
      expect(r8d1231Level(bad)).toBe(0)
      expect(isR8D1231(bad)).toBe(false)
    }
  })

  it('r8d1231Ids 与表键一致', () => {
    expect(r8d1231Ids()).toEqual(Object.keys(R8D1231))
  })

  it('r8d1231Level / isR8D1231 一致', () => {
    for (const key of Object.keys(R8D1231)) expect(r8d1231Level(key)).toBe(r8d1231Of(key)!.level)
    const hit = Object.keys(R8D1231).find((k) => r8d1231Level(k) >= 1)!
    expect(isR8D1231(hit)).toBe(true)
    expect(isR8D1231('nope')).toBe(false)
  })

  it('r8d1231Line 含文字', () => {
    const key = Object.keys(R8D1231)[0]
    expect(r8d1231Line(key)).toContain(r8d1231Of(key)!.text)
  })
})
