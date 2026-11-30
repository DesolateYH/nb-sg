import { describe, it, expect } from 'vitest'
import { R8D1270, r8d1270Of, r8d1270Line, r8d1270Level, isR8D1270, r8d1270Ids } from '../shared/social/npcR8d1270'

describe('NPC 无畏意', () => {
  it('每人都有无畏意记录', () => {
    for (const key of Object.keys(R8D1270)) {
      const v = r8d1270Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1270Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1270)[0]
    const v = r8d1270Of(key)!
    v.text = '污染'
    expect(r8d1270Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1270Of(bad)).toBeNull()
      expect(r8d1270Line(bad)).toBe('')
      expect(r8d1270Level(bad)).toBe(0)
      expect(isR8D1270(bad)).toBe(false)
    }
  })

  it('r8d1270Ids 与表键一致', () => {
    expect(r8d1270Ids()).toEqual(Object.keys(R8D1270))
  })

  it('r8d1270Level / isR8D1270 一致', () => {
    for (const key of Object.keys(R8D1270)) expect(r8d1270Level(key)).toBe(r8d1270Of(key)!.level)
    const hit = Object.keys(R8D1270).find((k) => r8d1270Level(k) >= 5)!
    expect(isR8D1270(hit)).toBe(true)
    expect(isR8D1270('nope')).toBe(false)
  })

  it('r8d1270Line 含文字', () => {
    const key = Object.keys(R8D1270)[0]
    expect(r8d1270Line(key)).toContain(r8d1270Of(key)!.text)
  })
})
