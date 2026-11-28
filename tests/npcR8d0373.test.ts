import { describe, it, expect } from 'vitest'
import { R8D0373, r8d0373Of, r8d0373Line, r8d0373Level, isR8D0373, r8d0373Ids } from '../shared/social/npcR8d0373'

describe('NPC 豪迈心', () => {
  it('每人都有豪迈心记录', () => {
    for (const key of Object.keys(R8D0373)) {
      const v = r8d0373Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0373Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0373)[0]
    const v = r8d0373Of(key)!
    v.text = '污染'
    expect(r8d0373Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0373Of(bad)).toBeNull()
      expect(r8d0373Line(bad)).toBe('')
      expect(r8d0373Level(bad)).toBe(0)
      expect(isR8D0373(bad)).toBe(false)
    }
  })

  it('r8d0373Ids 与表键一致', () => {
    expect(r8d0373Ids()).toEqual(Object.keys(R8D0373))
  })

  it('r8d0373Level / isR8D0373 一致', () => {
    for (const key of Object.keys(R8D0373)) expect(r8d0373Level(key)).toBe(r8d0373Of(key)!.level)
    const hit = Object.keys(R8D0373).find((k) => r8d0373Level(k) >= 3)!
    expect(isR8D0373(hit)).toBe(true)
    expect(isR8D0373('nope')).toBe(false)
  })

  it('r8d0373Line 含文字', () => {
    const key = Object.keys(R8D0373)[0]
    expect(r8d0373Line(key)).toContain(r8d0373Of(key)!.text)
  })
})
