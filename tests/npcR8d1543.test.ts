import { describe, it, expect } from 'vitest'
import { R8D1543, r8d1543Of, r8d1543Line, r8d1543Level, isR8D1543, r8d1543Ids } from '../shared/social/npcR8d1543'

describe('NPC 谨慎见', () => {
  it('每人都有谨慎见记录', () => {
    for (const key of Object.keys(R8D1543)) {
      const v = r8d1543Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1543Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1543)[0]
    const v = r8d1543Of(key)!
    v.text = '污染'
    expect(r8d1543Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1543Of(bad)).toBeNull()
      expect(r8d1543Line(bad)).toBe('')
      expect(r8d1543Level(bad)).toBe(0)
      expect(isR8D1543(bad)).toBe(false)
    }
  })

  it('r8d1543Ids 与表键一致', () => {
    expect(r8d1543Ids()).toEqual(Object.keys(R8D1543))
  })

  it('r8d1543Level / isR8D1543 一致', () => {
    for (const key of Object.keys(R8D1543)) expect(r8d1543Level(key)).toBe(r8d1543Of(key)!.level)
    const hit = Object.keys(R8D1543).find((k) => r8d1543Level(k) >= 3)!
    expect(isR8D1543(hit)).toBe(true)
    expect(isR8D1543('nope')).toBe(false)
  })

  it('r8d1543Line 含文字', () => {
    const key = Object.keys(R8D1543)[0]
    expect(r8d1543Line(key)).toContain(r8d1543Of(key)!.text)
  })
})
