import { describe, it, expect } from 'vitest'
import { R8D2763, r8d2763Of, r8d2763Line, r8d2763Level, isR8D2763, r8d2763Ids } from '../shared/social/npcR8d2763'

describe('NPC 风趣朗', () => {
  it('每人都有风趣朗记录', () => {
    for (const key of Object.keys(R8D2763)) {
      const v = r8d2763Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2763Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2763)[0]
    const v = r8d2763Of(key)!
    v.text = '污染'
    expect(r8d2763Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2763Of(bad)).toBeNull()
      expect(r8d2763Line(bad)).toBe('')
      expect(r8d2763Level(bad)).toBe(0)
      expect(isR8D2763(bad)).toBe(false)
    }
  })

  it('r8d2763Ids 与表键一致', () => {
    expect(r8d2763Ids()).toEqual(Object.keys(R8D2763))
  })

  it('r8d2763Level / isR8D2763 一致', () => {
    for (const key of Object.keys(R8D2763)) expect(r8d2763Level(key)).toBe(r8d2763Of(key)!.level)
    const hit = Object.keys(R8D2763).find((k) => r8d2763Level(k) >= 3)!
    expect(isR8D2763(hit)).toBe(true)
    expect(isR8D2763('nope')).toBe(false)
  })

  it('r8d2763Line 含文字', () => {
    const key = Object.keys(R8D2763)[0]
    expect(r8d2763Line(key)).toContain(r8d2763Of(key)!.text)
  })
})
