import { describe, it, expect } from 'vitest'
import { R8D1952, r8d1952Of, r8d1952Line, r8d1952Level, isR8D1952, r8d1952Ids } from '../shared/social/npcR8d1952'

describe('NPC 耿直怀', () => {
  it('每人都有耿直怀记录', () => {
    for (const key of Object.keys(R8D1952)) {
      const v = r8d1952Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1952Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1952)[0]
    const v = r8d1952Of(key)!
    v.text = '污染'
    expect(r8d1952Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1952Of(bad)).toBeNull()
      expect(r8d1952Line(bad)).toBe('')
      expect(r8d1952Level(bad)).toBe(0)
      expect(isR8D1952(bad)).toBe(false)
    }
  })

  it('r8d1952Ids 与表键一致', () => {
    expect(r8d1952Ids()).toEqual(Object.keys(R8D1952))
  })

  it('r8d1952Level / isR8D1952 一致', () => {
    for (const key of Object.keys(R8D1952)) expect(r8d1952Level(key)).toBe(r8d1952Of(key)!.level)
    const hit = Object.keys(R8D1952).find((k) => r8d1952Level(k) >= 2)!
    expect(isR8D1952(hit)).toBe(true)
    expect(isR8D1952('nope')).toBe(false)
  })

  it('r8d1952Line 含文字', () => {
    const key = Object.keys(R8D1952)[0]
    expect(r8d1952Line(key)).toContain(r8d1952Of(key)!.text)
  })
})
