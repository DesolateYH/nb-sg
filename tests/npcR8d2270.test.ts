import { describe, it, expect } from 'vitest'
import { R8D2270, r8d2270Of, r8d2270Line, r8d2270Level, isR8D2270, r8d2270Ids } from '../shared/social/npcR8d2270'

describe('NPC 无畏态', () => {
  it('每人都有无畏态记录', () => {
    for (const key of Object.keys(R8D2270)) {
      const v = r8d2270Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2270Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2270)[0]
    const v = r8d2270Of(key)!
    v.text = '污染'
    expect(r8d2270Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2270Of(bad)).toBeNull()
      expect(r8d2270Line(bad)).toBe('')
      expect(r8d2270Level(bad)).toBe(0)
      expect(isR8D2270(bad)).toBe(false)
    }
  })

  it('r8d2270Ids 与表键一致', () => {
    expect(r8d2270Ids()).toEqual(Object.keys(R8D2270))
  })

  it('r8d2270Level / isR8D2270 一致', () => {
    for (const key of Object.keys(R8D2270)) expect(r8d2270Level(key)).toBe(r8d2270Of(key)!.level)
    const hit = Object.keys(R8D2270).find((k) => r8d2270Level(k) >= 5)!
    expect(isR8D2270(hit)).toBe(true)
    expect(isR8D2270('nope')).toBe(false)
  })

  it('r8d2270Line 含文字', () => {
    const key = Object.keys(R8D2270)[0]
    expect(r8d2270Line(key)).toContain(r8d2270Of(key)!.text)
  })
})
