import { describe, it, expect } from 'vitest'
import { R8D1763, r8d1763Of, r8d1763Line, r8d1763Level, isR8D1763, r8d1763Ids } from '../shared/social/npcR8d1763'

describe('NPC 风趣品', () => {
  it('每人都有风趣品记录', () => {
    for (const key of Object.keys(R8D1763)) {
      const v = r8d1763Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1763Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1763)[0]
    const v = r8d1763Of(key)!
    v.text = '污染'
    expect(r8d1763Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1763Of(bad)).toBeNull()
      expect(r8d1763Line(bad)).toBe('')
      expect(r8d1763Level(bad)).toBe(0)
      expect(isR8D1763(bad)).toBe(false)
    }
  })

  it('r8d1763Ids 与表键一致', () => {
    expect(r8d1763Ids()).toEqual(Object.keys(R8D1763))
  })

  it('r8d1763Level / isR8D1763 一致', () => {
    for (const key of Object.keys(R8D1763)) expect(r8d1763Level(key)).toBe(r8d1763Of(key)!.level)
    const hit = Object.keys(R8D1763).find((k) => r8d1763Level(k) >= 3)!
    expect(isR8D1763(hit)).toBe(true)
    expect(isR8D1763('nope')).toBe(false)
  })

  it('r8d1763Line 含文字', () => {
    const key = Object.keys(R8D1763)[0]
    expect(r8d1763Line(key)).toContain(r8d1763Of(key)!.text)
  })
})
