import { describe, it, expect } from 'vitest'
import { R8D2628, r8d2628Of, r8d2628Line, r8d2628Level, isR8D2628, r8d2628Ids } from '../shared/social/npcR8d2628'

describe('NPC 老实韧', () => {
  it('每人都有老实韧记录', () => {
    for (const key of Object.keys(R8D2628)) {
      const v = r8d2628Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2628Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2628)[0]
    const v = r8d2628Of(key)!
    v.text = '污染'
    expect(r8d2628Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2628Of(bad)).toBeNull()
      expect(r8d2628Line(bad)).toBe('')
      expect(r8d2628Level(bad)).toBe(0)
      expect(isR8D2628(bad)).toBe(false)
    }
  })

  it('r8d2628Ids 与表键一致', () => {
    expect(r8d2628Ids()).toEqual(Object.keys(R8D2628))
  })

  it('r8d2628Level / isR8D2628 一致', () => {
    for (const key of Object.keys(R8D2628)) expect(r8d2628Level(key)).toBe(r8d2628Of(key)!.level)
    const hit = Object.keys(R8D2628).find((k) => r8d2628Level(k) >= 3)!
    expect(isR8D2628(hit)).toBe(true)
    expect(isR8D2628('nope')).toBe(false)
  })

  it('r8d2628Line 含文字', () => {
    const key = Object.keys(R8D2628)[0]
    expect(r8d2628Line(key)).toContain(r8d2628Of(key)!.text)
  })
})
