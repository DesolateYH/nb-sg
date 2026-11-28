import { describe, it, expect } from 'vitest'
import { R8D0036, r8d0036Of, r8d0036Line, r8d0036Level, isR8D0036, r8d0036Ids } from '../shared/social/npcR8d0036'

describe('NPC 大度度', () => {
  it('每人都有大度度记录', () => {
    for (const key of Object.keys(R8D0036)) {
      const v = r8d0036Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0036Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0036)[0]
    const v = r8d0036Of(key)!
    v.text = '污染'
    expect(r8d0036Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0036Of(bad)).toBeNull()
      expect(r8d0036Line(bad)).toBe('')
      expect(r8d0036Level(bad)).toBe(0)
      expect(isR8D0036(bad)).toBe(false)
    }
  })

  it('r8d0036Ids 与表键一致', () => {
    expect(r8d0036Ids()).toEqual(Object.keys(R8D0036))
  })

  it('r8d0036Level / isR8D0036 一致', () => {
    for (const key of Object.keys(R8D0036)) expect(r8d0036Level(key)).toBe(r8d0036Of(key)!.level)
    const hit = Object.keys(R8D0036).find((k) => r8d0036Level(k) >= 1)!
    expect(isR8D0036(hit)).toBe(true)
    expect(isR8D0036('nope')).toBe(false)
  })

  it('r8d0036Line 含文字', () => {
    const key = Object.keys(R8D0036)[0]
    expect(r8d0036Line(key)).toContain(r8d0036Of(key)!.text)
  })
})
