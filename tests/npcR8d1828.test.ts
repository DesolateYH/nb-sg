import { describe, it, expect } from 'vitest'
import { R8D1828, r8d1828Of, r8d1828Line, r8d1828Level, isR8D1828, r8d1828Ids } from '../shared/social/npcR8d1828'

describe('NPC 老实格', () => {
  it('每人都有老实格记录', () => {
    for (const key of Object.keys(R8D1828)) {
      const v = r8d1828Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1828Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1828)[0]
    const v = r8d1828Of(key)!
    v.text = '污染'
    expect(r8d1828Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1828Of(bad)).toBeNull()
      expect(r8d1828Line(bad)).toBe('')
      expect(r8d1828Level(bad)).toBe(0)
      expect(isR8D1828(bad)).toBe(false)
    }
  })

  it('r8d1828Ids 与表键一致', () => {
    expect(r8d1828Ids()).toEqual(Object.keys(R8D1828))
  })

  it('r8d1828Level / isR8D1828 一致', () => {
    for (const key of Object.keys(R8D1828)) expect(r8d1828Level(key)).toBe(r8d1828Of(key)!.level)
    const hit = Object.keys(R8D1828).find((k) => r8d1828Level(k) >= 3)!
    expect(isR8D1828(hit)).toBe(true)
    expect(isR8D1828('nope')).toBe(false)
  })

  it('r8d1828Line 含文字', () => {
    const key = Object.keys(R8D1828)[0]
    expect(r8d1828Line(key)).toContain(r8d1828Of(key)!.text)
  })
})
