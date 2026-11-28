import { describe, it, expect } from 'vitest'
import { R8D0270, r8d0270Of, r8d0270Line, r8d0270Level, isR8D0270, r8d0270Ids } from '../shared/social/npcR8d0270'

describe('NPC 无畏性', () => {
  it('每人都有无畏性记录', () => {
    for (const key of Object.keys(R8D0270)) {
      const v = r8d0270Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0270Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0270)[0]
    const v = r8d0270Of(key)!
    v.text = '污染'
    expect(r8d0270Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0270Of(bad)).toBeNull()
      expect(r8d0270Line(bad)).toBe('')
      expect(r8d0270Level(bad)).toBe(0)
      expect(isR8D0270(bad)).toBe(false)
    }
  })

  it('r8d0270Ids 与表键一致', () => {
    expect(r8d0270Ids()).toEqual(Object.keys(R8D0270))
  })

  it('r8d0270Level / isR8D0270 一致', () => {
    for (const key of Object.keys(R8D0270)) expect(r8d0270Level(key)).toBe(r8d0270Of(key)!.level)
    const hit = Object.keys(R8D0270).find((k) => r8d0270Level(k) >= 5)!
    expect(isR8D0270(hit)).toBe(true)
    expect(isR8D0270('nope')).toBe(false)
  })

  it('r8d0270Line 含文字', () => {
    const key = Object.keys(R8D0270)[0]
    expect(r8d0270Line(key)).toContain(r8d0270Of(key)!.text)
  })
})
