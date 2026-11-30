import { describe, it, expect } from 'vitest'
import { R8D2036, r8d2036Of, r8d2036Line, r8d2036Level, isR8D2036, r8d2036Ids } from '../shared/social/npcR8d2036'

describe('NPC 大度风', () => {
  it('每人都有大度风记录', () => {
    for (const key of Object.keys(R8D2036)) {
      const v = r8d2036Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2036Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2036)[0]
    const v = r8d2036Of(key)!
    v.text = '污染'
    expect(r8d2036Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2036Of(bad)).toBeNull()
      expect(r8d2036Line(bad)).toBe('')
      expect(r8d2036Level(bad)).toBe(0)
      expect(isR8D2036(bad)).toBe(false)
    }
  })

  it('r8d2036Ids 与表键一致', () => {
    expect(r8d2036Ids()).toEqual(Object.keys(R8D2036))
  })

  it('r8d2036Level / isR8D2036 一致', () => {
    for (const key of Object.keys(R8D2036)) expect(r8d2036Level(key)).toBe(r8d2036Of(key)!.level)
    const hit = Object.keys(R8D2036).find((k) => r8d2036Level(k) >= 1)!
    expect(isR8D2036(hit)).toBe(true)
    expect(isR8D2036('nope')).toBe(false)
  })

  it('r8d2036Line 含文字', () => {
    const key = Object.keys(R8D2036)[0]
    expect(r8d2036Line(key)).toContain(r8d2036Of(key)!.text)
  })
})
