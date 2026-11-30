import { describe, it, expect } from 'vitest'
import { R8D1438, r8d1438Of, r8d1438Line, r8d1438Level, isR8D1438, r8d1438Ids } from '../shared/social/npcR8d1438'

describe('NPC 和善思', () => {
  it('每人都有和善思记录', () => {
    for (const key of Object.keys(R8D1438)) {
      const v = r8d1438Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1438Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1438)[0]
    const v = r8d1438Of(key)!
    v.text = '污染'
    expect(r8d1438Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1438Of(bad)).toBeNull()
      expect(r8d1438Line(bad)).toBe('')
      expect(r8d1438Level(bad)).toBe(0)
      expect(isR8D1438(bad)).toBe(false)
    }
  })

  it('r8d1438Ids 与表键一致', () => {
    expect(r8d1438Ids()).toEqual(Object.keys(R8D1438))
  })

  it('r8d1438Level / isR8D1438 一致', () => {
    for (const key of Object.keys(R8D1438)) expect(r8d1438Level(key)).toBe(r8d1438Of(key)!.level)
    const hit = Object.keys(R8D1438).find((k) => r8d1438Level(k) >= 3)!
    expect(isR8D1438(hit)).toBe(true)
    expect(isR8D1438('nope')).toBe(false)
  })

  it('r8d1438Line 含文字', () => {
    const key = Object.keys(R8D1438)[0]
    expect(r8d1438Line(key)).toContain(r8d1438Of(key)!.text)
  })
})
