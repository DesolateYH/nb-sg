import { describe, it, expect } from 'vitest'
import { R8D2695, r8d2695Of, r8d2695Line, r8d2695Level, isR8D2695, r8d2695Ids } from '../shared/social/npcR8d2695'

describe('NPC 大方韧', () => {
  it('每人都有大方韧记录', () => {
    for (const key of Object.keys(R8D2695)) {
      const v = r8d2695Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2695Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2695)[0]
    const v = r8d2695Of(key)!
    v.text = '污染'
    expect(r8d2695Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2695Of(bad)).toBeNull()
      expect(r8d2695Line(bad)).toBe('')
      expect(r8d2695Level(bad)).toBe(0)
      expect(isR8D2695(bad)).toBe(false)
    }
  })

  it('r8d2695Ids 与表键一致', () => {
    expect(r8d2695Ids()).toEqual(Object.keys(R8D2695))
  })

  it('r8d2695Level / isR8D2695 一致', () => {
    for (const key of Object.keys(R8D2695)) expect(r8d2695Level(key)).toBe(r8d2695Of(key)!.level)
    const hit = Object.keys(R8D2695).find((k) => r8d2695Level(k) >= 5)!
    expect(isR8D2695(hit)).toBe(true)
    expect(isR8D2695('nope')).toBe(false)
  })

  it('r8d2695Line 含文字', () => {
    const key = Object.keys(R8D2695)[0]
    expect(r8d2695Line(key)).toContain(r8d2695Of(key)!.text)
  })
})
