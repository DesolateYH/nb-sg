import { describe, it, expect } from 'vitest'
import { R8D1341, r8d1341Of, r8d1341Line, r8d1341Level, isR8D1341, r8d1341Ids } from '../shared/social/npcR8d1341'

describe('NPC 谦逊念', () => {
  it('每人都有谦逊念记录', () => {
    for (const key of Object.keys(R8D1341)) {
      const v = r8d1341Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1341Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1341)[0]
    const v = r8d1341Of(key)!
    v.text = '污染'
    expect(r8d1341Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1341Of(bad)).toBeNull()
      expect(r8d1341Line(bad)).toBe('')
      expect(r8d1341Level(bad)).toBe(0)
      expect(isR8D1341(bad)).toBe(false)
    }
  })

  it('r8d1341Ids 与表键一致', () => {
    expect(r8d1341Ids()).toEqual(Object.keys(R8D1341))
  })

  it('r8d1341Level / isR8D1341 一致', () => {
    for (const key of Object.keys(R8D1341)) expect(r8d1341Level(key)).toBe(r8d1341Of(key)!.level)
    const hit = Object.keys(R8D1341).find((k) => r8d1341Level(k) >= 1)!
    expect(isR8D1341(hit)).toBe(true)
    expect(isR8D1341('nope')).toBe(false)
  })

  it('r8d1341Line 含文字', () => {
    const key = Object.keys(R8D1341)[0]
    expect(r8d1341Line(key)).toContain(r8d1341Of(key)!.text)
  })
})
