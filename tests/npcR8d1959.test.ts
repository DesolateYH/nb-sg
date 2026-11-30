import { describe, it, expect } from 'vitest'
import { R8D1959, r8d1959Of, r8d1959Line, r8d1959Level, isR8D1959, r8d1959Ids } from '../shared/social/npcR8d1959'

describe('NPC 纯真怀', () => {
  it('每人都有纯真怀记录', () => {
    for (const key of Object.keys(R8D1959)) {
      const v = r8d1959Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1959Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1959)[0]
    const v = r8d1959Of(key)!
    v.text = '污染'
    expect(r8d1959Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1959Of(bad)).toBeNull()
      expect(r8d1959Line(bad)).toBe('')
      expect(r8d1959Level(bad)).toBe(0)
      expect(isR8D1959(bad)).toBe(false)
    }
  })

  it('r8d1959Ids 与表键一致', () => {
    expect(r8d1959Ids()).toEqual(Object.keys(R8D1959))
  })

  it('r8d1959Level / isR8D1959 一致', () => {
    for (const key of Object.keys(R8D1959)) expect(r8d1959Level(key)).toBe(r8d1959Of(key)!.level)
    const hit = Object.keys(R8D1959).find((k) => r8d1959Level(k) >= 4)!
    expect(isR8D1959(hit)).toBe(true)
    expect(isR8D1959('nope')).toBe(false)
  })

  it('r8d1959Line 含文字', () => {
    const key = Object.keys(R8D1959)[0]
    expect(r8d1959Line(key)).toContain(r8d1959Of(key)!.text)
  })
})
