import { describe, it, expect } from 'vitest'
import { R8D0543, r8d0543Of, r8d0543Line, r8d0543Level, isR8D0543, r8d0543Ids } from '../shared/social/npcR8d0543'

describe('NPC 谨慎神', () => {
  it('每人都有谨慎神记录', () => {
    for (const key of Object.keys(R8D0543)) {
      const v = r8d0543Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0543Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0543)[0]
    const v = r8d0543Of(key)!
    v.text = '污染'
    expect(r8d0543Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0543Of(bad)).toBeNull()
      expect(r8d0543Line(bad)).toBe('')
      expect(r8d0543Level(bad)).toBe(0)
      expect(isR8D0543(bad)).toBe(false)
    }
  })

  it('r8d0543Ids 与表键一致', () => {
    expect(r8d0543Ids()).toEqual(Object.keys(R8D0543))
  })

  it('r8d0543Level / isR8D0543 一致', () => {
    for (const key of Object.keys(R8D0543)) expect(r8d0543Level(key)).toBe(r8d0543Of(key)!.level)
    const hit = Object.keys(R8D0543).find((k) => r8d0543Level(k) >= 3)!
    expect(isR8D0543(hit)).toBe(true)
    expect(isR8D0543('nope')).toBe(false)
  })

  it('r8d0543Line 含文字', () => {
    const key = Object.keys(R8D0543)[0]
    expect(r8d0543Line(key)).toContain(r8d0543Of(key)!.text)
  })
})
