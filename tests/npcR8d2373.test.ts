import { describe, it, expect } from 'vitest'
import { R8D2373, r8d2373Of, r8d2373Line, r8d2373Level, isR8D2373, r8d2373Ids } from '../shared/social/npcR8d2373'

describe('NPC 豪迈魂', () => {
  it('每人都有豪迈魂记录', () => {
    for (const key of Object.keys(R8D2373)) {
      const v = r8d2373Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2373Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2373)[0]
    const v = r8d2373Of(key)!
    v.text = '污染'
    expect(r8d2373Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2373Of(bad)).toBeNull()
      expect(r8d2373Line(bad)).toBe('')
      expect(r8d2373Level(bad)).toBe(0)
      expect(isR8D2373(bad)).toBe(false)
    }
  })

  it('r8d2373Ids 与表键一致', () => {
    expect(r8d2373Ids()).toEqual(Object.keys(R8D2373))
  })

  it('r8d2373Level / isR8D2373 一致', () => {
    for (const key of Object.keys(R8D2373)) expect(r8d2373Level(key)).toBe(r8d2373Of(key)!.level)
    const hit = Object.keys(R8D2373).find((k) => r8d2373Level(k) >= 3)!
    expect(isR8D2373(hit)).toBe(true)
    expect(isR8D2373('nope')).toBe(false)
  })

  it('r8d2373Line 含文字', () => {
    const key = Object.keys(R8D2373)[0]
    expect(r8d2373Line(key)).toContain(r8d2373Of(key)!.text)
  })
})
