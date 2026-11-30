import { describe, it, expect } from 'vitest'
import { R8D1373, r8d1373Of, r8d1373Line, r8d1373Level, isR8D1373, r8d1373Ids } from '../shared/social/npcR8d1373'

describe('NPC 豪迈念', () => {
  it('每人都有豪迈念记录', () => {
    for (const key of Object.keys(R8D1373)) {
      const v = r8d1373Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1373Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1373)[0]
    const v = r8d1373Of(key)!
    v.text = '污染'
    expect(r8d1373Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1373Of(bad)).toBeNull()
      expect(r8d1373Line(bad)).toBe('')
      expect(r8d1373Level(bad)).toBe(0)
      expect(isR8D1373(bad)).toBe(false)
    }
  })

  it('r8d1373Ids 与表键一致', () => {
    expect(r8d1373Ids()).toEqual(Object.keys(R8D1373))
  })

  it('r8d1373Level / isR8D1373 一致', () => {
    for (const key of Object.keys(R8D1373)) expect(r8d1373Level(key)).toBe(r8d1373Of(key)!.level)
    const hit = Object.keys(R8D1373).find((k) => r8d1373Level(k) >= 3)!
    expect(isR8D1373(hit)).toBe(true)
    expect(isR8D1373('nope')).toBe(false)
  })

  it('r8d1373Line 含文字', () => {
    const key = Object.keys(R8D1373)[0]
    expect(r8d1373Line(key)).toContain(r8d1373Of(key)!.text)
  })
})
