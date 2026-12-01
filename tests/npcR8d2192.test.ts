import { describe, it, expect } from 'vitest'
import { R8D2192, r8d2192Of, r8d2192Line, r8d2192Level, isR8D2192, r8d2192Ids } from '../shared/social/npcR8d2192'

describe('NPC 担当姿', () => {
  it('每人都有担当姿记录', () => {
    for (const key of Object.keys(R8D2192)) {
      const v = r8d2192Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2192Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2192)[0]
    const v = r8d2192Of(key)!
    v.text = '污染'
    expect(r8d2192Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2192Of(bad)).toBeNull()
      expect(r8d2192Line(bad)).toBe('')
      expect(r8d2192Level(bad)).toBe(0)
      expect(isR8D2192(bad)).toBe(false)
    }
  })

  it('r8d2192Ids 与表键一致', () => {
    expect(r8d2192Ids()).toEqual(Object.keys(R8D2192))
  })

  it('r8d2192Level / isR8D2192 一致', () => {
    for (const key of Object.keys(R8D2192)) expect(r8d2192Level(key)).toBe(r8d2192Of(key)!.level)
    const hit = Object.keys(R8D2192).find((k) => r8d2192Level(k) >= 2)!
    expect(isR8D2192(hit)).toBe(true)
    expect(isR8D2192('nope')).toBe(false)
  })

  it('r8d2192Line 含文字', () => {
    const key = Object.keys(R8D2192)[0]
    expect(r8d2192Line(key)).toContain(r8d2192Of(key)!.text)
  })
})
