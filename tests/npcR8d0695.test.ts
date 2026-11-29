import { describe, it, expect } from 'vitest'
import { R8D0695, r8d0695Of, r8d0695Line, r8d0695Level, isR8D0695, r8d0695Ids } from '../shared/social/npcR8d0695'

describe('NPC 大方韵', () => {
  it('每人都有大方韵记录', () => {
    for (const key of Object.keys(R8D0695)) {
      const v = r8d0695Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0695Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0695)[0]
    const v = r8d0695Of(key)!
    v.text = '污染'
    expect(r8d0695Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0695Of(bad)).toBeNull()
      expect(r8d0695Line(bad)).toBe('')
      expect(r8d0695Level(bad)).toBe(0)
      expect(isR8D0695(bad)).toBe(false)
    }
  })

  it('r8d0695Ids 与表键一致', () => {
    expect(r8d0695Ids()).toEqual(Object.keys(R8D0695))
  })

  it('r8d0695Level / isR8D0695 一致', () => {
    for (const key of Object.keys(R8D0695)) expect(r8d0695Level(key)).toBe(r8d0695Of(key)!.level)
    const hit = Object.keys(R8D0695).find((k) => r8d0695Level(k) >= 5)!
    expect(isR8D0695(hit)).toBe(true)
    expect(isR8D0695('nope')).toBe(false)
  })

  it('r8d0695Line 含文字', () => {
    const key = Object.keys(R8D0695)[0]
    expect(r8d0695Line(key)).toContain(r8d0695Of(key)!.text)
  })
})
