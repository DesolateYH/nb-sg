import { describe, it, expect } from 'vitest'
import { R8D0921, r8d0921Of, r8d0921Line, r8d0921Level, isR8D0921, r8d0921Ids } from '../shared/social/npcR8d0921'

describe('NPC 认真锋', () => {
  it('每人都有认真锋记录', () => {
    for (const key of Object.keys(R8D0921)) {
      const v = r8d0921Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0921Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0921)[0]
    const v = r8d0921Of(key)!
    v.text = '污染'
    expect(r8d0921Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0921Of(bad)).toBeNull()
      expect(r8d0921Line(bad)).toBe('')
      expect(r8d0921Level(bad)).toBe(0)
      expect(isR8D0921(bad)).toBe(false)
    }
  })

  it('r8d0921Ids 与表键一致', () => {
    expect(r8d0921Ids()).toEqual(Object.keys(R8D0921))
  })

  it('r8d0921Level / isR8D0921 一致', () => {
    for (const key of Object.keys(R8D0921)) expect(r8d0921Level(key)).toBe(r8d0921Of(key)!.level)
    const hit = Object.keys(R8D0921).find((k) => r8d0921Level(k) >= 1)!
    expect(isR8D0921(hit)).toBe(true)
    expect(isR8D0921('nope')).toBe(false)
  })

  it('r8d0921Line 含文字', () => {
    const key = Object.keys(R8D0921)[0]
    expect(r8d0921Line(key)).toContain(r8d0921Of(key)!.text)
  })
})
