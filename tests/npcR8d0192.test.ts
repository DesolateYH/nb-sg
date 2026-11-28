import { describe, it, expect } from 'vitest'
import { R8D0192, r8d0192Of, r8d0192Line, r8d0192Level, isR8D0192, r8d0192Ids } from '../shared/social/npcR8d0192'

describe('NPC 担当感', () => {
  it('每人都有担当感记录', () => {
    for (const key of Object.keys(R8D0192)) {
      const v = r8d0192Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0192Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0192)[0]
    const v = r8d0192Of(key)!
    v.text = '污染'
    expect(r8d0192Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0192Of(bad)).toBeNull()
      expect(r8d0192Line(bad)).toBe('')
      expect(r8d0192Level(bad)).toBe(0)
      expect(isR8D0192(bad)).toBe(false)
    }
  })

  it('r8d0192Ids 与表键一致', () => {
    expect(r8d0192Ids()).toEqual(Object.keys(R8D0192))
  })

  it('r8d0192Level / isR8D0192 一致', () => {
    for (const key of Object.keys(R8D0192)) expect(r8d0192Level(key)).toBe(r8d0192Of(key)!.level)
    const hit = Object.keys(R8D0192).find((k) => r8d0192Level(k) >= 2)!
    expect(isR8D0192(hit)).toBe(true)
    expect(isR8D0192('nope')).toBe(false)
  })

  it('r8d0192Line 含文字', () => {
    const key = Object.keys(R8D0192)[0]
    expect(r8d0192Line(key)).toContain(r8d0192Of(key)!.text)
  })
})
