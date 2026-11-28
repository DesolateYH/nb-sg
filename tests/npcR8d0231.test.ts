import { describe, it, expect } from 'vitest'
import { R8D0231, r8d0231Of, r8d0231Line, r8d0231Level, isR8D0231, r8d0231Ids } from '../shared/social/npcR8d0231'

describe('NPC 热忱性', () => {
  it('每人都有热忱性记录', () => {
    for (const key of Object.keys(R8D0231)) {
      const v = r8d0231Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0231Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0231)[0]
    const v = r8d0231Of(key)!
    v.text = '污染'
    expect(r8d0231Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0231Of(bad)).toBeNull()
      expect(r8d0231Line(bad)).toBe('')
      expect(r8d0231Level(bad)).toBe(0)
      expect(isR8D0231(bad)).toBe(false)
    }
  })

  it('r8d0231Ids 与表键一致', () => {
    expect(r8d0231Ids()).toEqual(Object.keys(R8D0231))
  })

  it('r8d0231Level / isR8D0231 一致', () => {
    for (const key of Object.keys(R8D0231)) expect(r8d0231Level(key)).toBe(r8d0231Of(key)!.level)
    const hit = Object.keys(R8D0231).find((k) => r8d0231Level(k) >= 1)!
    expect(isR8D0231(hit)).toBe(true)
    expect(isR8D0231('nope')).toBe(false)
  })

  it('r8d0231Line 含文字', () => {
    const key = Object.keys(R8D0231)[0]
    expect(r8d0231Line(key)).toContain(r8d0231Of(key)!.text)
  })
})
