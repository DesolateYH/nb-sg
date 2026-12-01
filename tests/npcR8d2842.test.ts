import { describe, it, expect } from 'vitest'
import { R8D2842, r8d2842Of, r8d2842Line, r8d2842Level, isR8D2842, r8d2842Ids } from '../shared/social/npcR8d2842'

describe('NPC 虚心肃', () => {
  it('每人都有虚心肃记录', () => {
    for (const key of Object.keys(R8D2842)) {
      const v = r8d2842Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2842Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2842)[0]
    const v = r8d2842Of(key)!
    v.text = '污染'
    expect(r8d2842Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2842Of(bad)).toBeNull()
      expect(r8d2842Line(bad)).toBe('')
      expect(r8d2842Level(bad)).toBe(0)
      expect(isR8D2842(bad)).toBe(false)
    }
  })

  it('r8d2842Ids 与表键一致', () => {
    expect(r8d2842Ids()).toEqual(Object.keys(R8D2842))
  })

  it('r8d2842Level / isR8D2842 一致', () => {
    for (const key of Object.keys(R8D2842)) expect(r8d2842Level(key)).toBe(r8d2842Of(key)!.level)
    const hit = Object.keys(R8D2842).find((k) => r8d2842Level(k) >= 2)!
    expect(isR8D2842(hit)).toBe(true)
    expect(isR8D2842('nope')).toBe(false)
  })

  it('r8d2842Line 含文字', () => {
    const key = Object.keys(R8D2842)[0]
    expect(r8d2842Line(key)).toContain(r8d2842Of(key)!.text)
  })
})
