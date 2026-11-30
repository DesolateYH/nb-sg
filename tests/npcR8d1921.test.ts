import { describe, it, expect } from 'vitest'
import { R8D1921, r8d1921Of, r8d1921Line, r8d1921Level, isR8D1921, r8d1921Ids } from '../shared/social/npcR8d1921'

describe('NPC 认真怀', () => {
  it('每人都有认真怀记录', () => {
    for (const key of Object.keys(R8D1921)) {
      const v = r8d1921Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1921Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1921)[0]
    const v = r8d1921Of(key)!
    v.text = '污染'
    expect(r8d1921Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1921Of(bad)).toBeNull()
      expect(r8d1921Line(bad)).toBe('')
      expect(r8d1921Level(bad)).toBe(0)
      expect(isR8D1921(bad)).toBe(false)
    }
  })

  it('r8d1921Ids 与表键一致', () => {
    expect(r8d1921Ids()).toEqual(Object.keys(R8D1921))
  })

  it('r8d1921Level / isR8D1921 一致', () => {
    for (const key of Object.keys(R8D1921)) expect(r8d1921Level(key)).toBe(r8d1921Of(key)!.level)
    const hit = Object.keys(R8D1921).find((k) => r8d1921Level(k) >= 1)!
    expect(isR8D1921(hit)).toBe(true)
    expect(isR8D1921('nope')).toBe(false)
  })

  it('r8d1921Line 含文字', () => {
    const key = Object.keys(R8D1921)[0]
    expect(r8d1921Line(key)).toContain(r8d1921Of(key)!.text)
  })
})
