import { describe, it, expect } from 'vitest'
import { R8D2438, r8d2438Of, r8d2438Line, r8d2438Level, isR8D2438, r8d2438Ids } from '../shared/social/npcR8d2438'

describe('NPC 和善魄', () => {
  it('每人都有和善魄记录', () => {
    for (const key of Object.keys(R8D2438)) {
      const v = r8d2438Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2438Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2438)[0]
    const v = r8d2438Of(key)!
    v.text = '污染'
    expect(r8d2438Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2438Of(bad)).toBeNull()
      expect(r8d2438Line(bad)).toBe('')
      expect(r8d2438Level(bad)).toBe(0)
      expect(isR8D2438(bad)).toBe(false)
    }
  })

  it('r8d2438Ids 与表键一致', () => {
    expect(r8d2438Ids()).toEqual(Object.keys(R8D2438))
  })

  it('r8d2438Level / isR8D2438 一致', () => {
    for (const key of Object.keys(R8D2438)) expect(r8d2438Level(key)).toBe(r8d2438Of(key)!.level)
    const hit = Object.keys(R8D2438).find((k) => r8d2438Level(k) >= 3)!
    expect(isR8D2438(hit)).toBe(true)
    expect(isR8D2438('nope')).toBe(false)
  })

  it('r8d2438Line 含文字', () => {
    const key = Object.keys(R8D2438)[0]
    expect(r8d2438Line(key)).toContain(r8d2438Of(key)!.text)
  })
})
