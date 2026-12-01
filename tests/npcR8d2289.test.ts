import { describe, it, expect } from 'vitest'
import { R8D2289, r8d2289Of, r8d2289Line, r8d2289Level, isR8D2289, r8d2289Ids } from '../shared/social/npcR8d2289'

describe('NPC 守信态', () => {
  it('每人都有守信态记录', () => {
    for (const key of Object.keys(R8D2289)) {
      const v = r8d2289Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2289Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2289)[0]
    const v = r8d2289Of(key)!
    v.text = '污染'
    expect(r8d2289Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2289Of(bad)).toBeNull()
      expect(r8d2289Line(bad)).toBe('')
      expect(r8d2289Level(bad)).toBe(0)
      expect(isR8D2289(bad)).toBe(false)
    }
  })

  it('r8d2289Ids 与表键一致', () => {
    expect(r8d2289Ids()).toEqual(Object.keys(R8D2289))
  })

  it('r8d2289Level / isR8D2289 一致', () => {
    for (const key of Object.keys(R8D2289)) expect(r8d2289Level(key)).toBe(r8d2289Of(key)!.level)
    const hit = Object.keys(R8D2289).find((k) => r8d2289Level(k) >= 4)!
    expect(isR8D2289(hit)).toBe(true)
    expect(isR8D2289('nope')).toBe(false)
  })

  it('r8d2289Line 含文字', () => {
    const key = Object.keys(R8D2289)[0]
    expect(r8d2289Line(key)).toContain(r8d2289Of(key)!.text)
  })
})
