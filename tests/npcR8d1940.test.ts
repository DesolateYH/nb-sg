import { describe, it, expect } from 'vitest'
import { R8D1940, r8d1940Of, r8d1940Line, r8d1940Level, isR8D1940, r8d1940Ids } from '../shared/social/npcR8d1940'

describe('NPC 亲切怀', () => {
  it('每人都有亲切怀记录', () => {
    for (const key of Object.keys(R8D1940)) {
      const v = r8d1940Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1940Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1940)[0]
    const v = r8d1940Of(key)!
    v.text = '污染'
    expect(r8d1940Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1940Of(bad)).toBeNull()
      expect(r8d1940Line(bad)).toBe('')
      expect(r8d1940Level(bad)).toBe(0)
      expect(isR8D1940(bad)).toBe(false)
    }
  })

  it('r8d1940Ids 与表键一致', () => {
    expect(r8d1940Ids()).toEqual(Object.keys(R8D1940))
  })

  it('r8d1940Level / isR8D1940 一致', () => {
    for (const key of Object.keys(R8D1940)) expect(r8d1940Level(key)).toBe(r8d1940Of(key)!.level)
    const hit = Object.keys(R8D1940).find((k) => r8d1940Level(k) >= 5)!
    expect(isR8D1940(hit)).toBe(true)
    expect(isR8D1940('nope')).toBe(false)
  })

  it('r8d1940Line 含文字', () => {
    const key = Object.keys(R8D1940)[0]
    expect(r8d1940Line(key)).toContain(r8d1940Of(key)!.text)
  })
})
