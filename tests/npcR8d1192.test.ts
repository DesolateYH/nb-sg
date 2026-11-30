import { describe, it, expect } from 'vitest'
import { R8D1192, r8d1192Of, r8d1192Line, r8d1192Level, isR8D1192, r8d1192Ids } from '../shared/social/npcR8d1192'

describe('NPC 担当情', () => {
  it('每人都有担当情记录', () => {
    for (const key of Object.keys(R8D1192)) {
      const v = r8d1192Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1192Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1192)[0]
    const v = r8d1192Of(key)!
    v.text = '污染'
    expect(r8d1192Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1192Of(bad)).toBeNull()
      expect(r8d1192Line(bad)).toBe('')
      expect(r8d1192Level(bad)).toBe(0)
      expect(isR8D1192(bad)).toBe(false)
    }
  })

  it('r8d1192Ids 与表键一致', () => {
    expect(r8d1192Ids()).toEqual(Object.keys(R8D1192))
  })

  it('r8d1192Level / isR8D1192 一致', () => {
    for (const key of Object.keys(R8D1192)) expect(r8d1192Level(key)).toBe(r8d1192Of(key)!.level)
    const hit = Object.keys(R8D1192).find((k) => r8d1192Level(k) >= 2)!
    expect(isR8D1192(hit)).toBe(true)
    expect(isR8D1192('nope')).toBe(false)
  })

  it('r8d1192Line 含文字', () => {
    const key = Object.keys(R8D1192)[0]
    expect(r8d1192Line(key)).toContain(r8d1192Of(key)!.text)
  })
})
