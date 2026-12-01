import { describe, it, expect } from 'vitest'
import { R8D2341, r8d2341Of, r8d2341Line, r8d2341Level, isR8D2341, r8d2341Ids } from '../shared/social/npcR8d2341'

describe('NPC 谦逊魂', () => {
  it('每人都有谦逊魂记录', () => {
    for (const key of Object.keys(R8D2341)) {
      const v = r8d2341Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2341Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2341)[0]
    const v = r8d2341Of(key)!
    v.text = '污染'
    expect(r8d2341Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2341Of(bad)).toBeNull()
      expect(r8d2341Line(bad)).toBe('')
      expect(r8d2341Level(bad)).toBe(0)
      expect(isR8D2341(bad)).toBe(false)
    }
  })

  it('r8d2341Ids 与表键一致', () => {
    expect(r8d2341Ids()).toEqual(Object.keys(R8D2341))
  })

  it('r8d2341Level / isR8D2341 一致', () => {
    for (const key of Object.keys(R8D2341)) expect(r8d2341Level(key)).toBe(r8d2341Of(key)!.level)
    const hit = Object.keys(R8D2341).find((k) => r8d2341Level(k) >= 1)!
    expect(isR8D2341(hit)).toBe(true)
    expect(isR8D2341('nope')).toBe(false)
  })

  it('r8d2341Line 含文字', () => {
    const key = Object.keys(R8D2341)[0]
    expect(r8d2341Line(key)).toContain(r8d2341Of(key)!.text)
  })
})
