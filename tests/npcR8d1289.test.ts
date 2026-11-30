import { describe, it, expect } from 'vitest'
import { R8D1289, r8d1289Of, r8d1289Line, r8d1289Level, isR8D1289, r8d1289Ids } from '../shared/social/npcR8d1289'

describe('NPC 守信意', () => {
  it('每人都有守信意记录', () => {
    for (const key of Object.keys(R8D1289)) {
      const v = r8d1289Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1289Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1289)[0]
    const v = r8d1289Of(key)!
    v.text = '污染'
    expect(r8d1289Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1289Of(bad)).toBeNull()
      expect(r8d1289Line(bad)).toBe('')
      expect(r8d1289Level(bad)).toBe(0)
      expect(isR8D1289(bad)).toBe(false)
    }
  })

  it('r8d1289Ids 与表键一致', () => {
    expect(r8d1289Ids()).toEqual(Object.keys(R8D1289))
  })

  it('r8d1289Level / isR8D1289 一致', () => {
    for (const key of Object.keys(R8D1289)) expect(r8d1289Level(key)).toBe(r8d1289Of(key)!.level)
    const hit = Object.keys(R8D1289).find((k) => r8d1289Level(k) >= 4)!
    expect(isR8D1289(hit)).toBe(true)
    expect(isR8D1289('nope')).toBe(false)
  })

  it('r8d1289Line 含文字', () => {
    const key = Object.keys(R8D1289)[0]
    expect(r8d1289Line(key)).toContain(r8d1289Of(key)!.text)
  })
})
