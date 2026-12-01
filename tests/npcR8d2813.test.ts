import { describe, it, expect } from 'vitest'
import { R8D2813, r8d2813Of, r8d2813Line, r8d2813Level, isR8D2813, r8d2813Ids } from '../shared/social/npcR8d2813'

describe('NPC 果断肃', () => {
  it('每人都有果断肃记录', () => {
    for (const key of Object.keys(R8D2813)) {
      const v = r8d2813Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2813Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2813)[0]
    const v = r8d2813Of(key)!
    v.text = '污染'
    expect(r8d2813Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2813Of(bad)).toBeNull()
      expect(r8d2813Line(bad)).toBe('')
      expect(r8d2813Level(bad)).toBe(0)
      expect(isR8D2813(bad)).toBe(false)
    }
  })

  it('r8d2813Ids 与表键一致', () => {
    expect(r8d2813Ids()).toEqual(Object.keys(R8D2813))
  })

  it('r8d2813Level / isR8D2813 一致', () => {
    for (const key of Object.keys(R8D2813)) expect(r8d2813Level(key)).toBe(r8d2813Of(key)!.level)
    const hit = Object.keys(R8D2813).find((k) => r8d2813Level(k) >= 3)!
    expect(isR8D2813(hit)).toBe(true)
    expect(isR8D2813('nope')).toBe(false)
  })

  it('r8d2813Line 含文字', () => {
    const key = Object.keys(R8D2813)[0]
    expect(r8d2813Line(key)).toContain(r8d2813Of(key)!.text)
  })
})
