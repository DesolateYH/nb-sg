import { describe, it, expect } from 'vitest'
import { R8D1695, r8d1695Of, r8d1695Line, r8d1695Level, isR8D1695, r8d1695Ids } from '../shared/social/npcR8d1695'

describe('NPC 大方识', () => {
  it('每人都有大方识记录', () => {
    for (const key of Object.keys(R8D1695)) {
      const v = r8d1695Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1695Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1695)[0]
    const v = r8d1695Of(key)!
    v.text = '污染'
    expect(r8d1695Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1695Of(bad)).toBeNull()
      expect(r8d1695Line(bad)).toBe('')
      expect(r8d1695Level(bad)).toBe(0)
      expect(isR8D1695(bad)).toBe(false)
    }
  })

  it('r8d1695Ids 与表键一致', () => {
    expect(r8d1695Ids()).toEqual(Object.keys(R8D1695))
  })

  it('r8d1695Level / isR8D1695 一致', () => {
    for (const key of Object.keys(R8D1695)) expect(r8d1695Level(key)).toBe(r8d1695Of(key)!.level)
    const hit = Object.keys(R8D1695).find((k) => r8d1695Level(k) >= 5)!
    expect(isR8D1695(hit)).toBe(true)
    expect(isR8D1695('nope')).toBe(false)
  })

  it('r8d1695Line 含文字', () => {
    const key = Object.keys(R8D1695)[0]
    expect(r8d1695Line(key)).toContain(r8d1695Of(key)!.text)
  })
})
