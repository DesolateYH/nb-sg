import { describe, it, expect } from 'vitest'
import { R8D1036, r8d1036Of, r8d1036Line, r8d1036Level, isR8D1036, r8d1036Ids } from '../shared/social/npcR8d1036'

describe('NPC 大度志', () => {
  it('每人都有大度志记录', () => {
    for (const key of Object.keys(R8D1036)) {
      const v = r8d1036Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1036Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1036)[0]
    const v = r8d1036Of(key)!
    v.text = '污染'
    expect(r8d1036Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1036Of(bad)).toBeNull()
      expect(r8d1036Line(bad)).toBe('')
      expect(r8d1036Level(bad)).toBe(0)
      expect(isR8D1036(bad)).toBe(false)
    }
  })

  it('r8d1036Ids 与表键一致', () => {
    expect(r8d1036Ids()).toEqual(Object.keys(R8D1036))
  })

  it('r8d1036Level / isR8D1036 一致', () => {
    for (const key of Object.keys(R8D1036)) expect(r8d1036Level(key)).toBe(r8d1036Of(key)!.level)
    const hit = Object.keys(R8D1036).find((k) => r8d1036Level(k) >= 1)!
    expect(isR8D1036(hit)).toBe(true)
    expect(isR8D1036('nope')).toBe(false)
  })

  it('r8d1036Line 含文字', () => {
    const key = Object.keys(R8D1036)[0]
    expect(r8d1036Line(key)).toContain(r8d1036Of(key)!.text)
  })
})
