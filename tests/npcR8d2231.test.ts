import { describe, it, expect } from 'vitest'
import { R8D2231, r8d2231Of, r8d2231Line, r8d2231Level, isR8D2231, r8d2231Ids } from '../shared/social/npcR8d2231'

describe('NPC 热忱态', () => {
  it('每人都有热忱态记录', () => {
    for (const key of Object.keys(R8D2231)) {
      const v = r8d2231Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2231Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2231)[0]
    const v = r8d2231Of(key)!
    v.text = '污染'
    expect(r8d2231Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2231Of(bad)).toBeNull()
      expect(r8d2231Line(bad)).toBe('')
      expect(r8d2231Level(bad)).toBe(0)
      expect(isR8D2231(bad)).toBe(false)
    }
  })

  it('r8d2231Ids 与表键一致', () => {
    expect(r8d2231Ids()).toEqual(Object.keys(R8D2231))
  })

  it('r8d2231Level / isR8D2231 一致', () => {
    for (const key of Object.keys(R8D2231)) expect(r8d2231Level(key)).toBe(r8d2231Of(key)!.level)
    const hit = Object.keys(R8D2231).find((k) => r8d2231Level(k) >= 1)!
    expect(isR8D2231(hit)).toBe(true)
    expect(isR8D2231('nope')).toBe(false)
  })

  it('r8d2231Line 含文字', () => {
    const key = Object.keys(R8D2231)[0]
    expect(r8d2231Line(key)).toContain(r8d2231Of(key)!.text)
  })
})
