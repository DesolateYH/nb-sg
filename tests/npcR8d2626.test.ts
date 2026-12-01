import { describe, it, expect } from 'vitest'
import { R8D2626, r8d2626Of, r8d2626Line, r8d2626Level, isR8D2626, r8d2626Ids } from '../shared/social/npcR8d2626'

describe('NPC 踏实韧', () => {
  it('每人都有踏实韧记录', () => {
    for (const key of Object.keys(R8D2626)) {
      const v = r8d2626Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2626Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2626)[0]
    const v = r8d2626Of(key)!
    v.text = '污染'
    expect(r8d2626Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2626Of(bad)).toBeNull()
      expect(r8d2626Line(bad)).toBe('')
      expect(r8d2626Level(bad)).toBe(0)
      expect(isR8D2626(bad)).toBe(false)
    }
  })

  it('r8d2626Ids 与表键一致', () => {
    expect(r8d2626Ids()).toEqual(Object.keys(R8D2626))
  })

  it('r8d2626Level / isR8D2626 一致', () => {
    for (const key of Object.keys(R8D2626)) expect(r8d2626Level(key)).toBe(r8d2626Of(key)!.level)
    const hit = Object.keys(R8D2626).find((k) => r8d2626Level(k) >= 1)!
    expect(isR8D2626(hit)).toBe(true)
    expect(isR8D2626('nope')).toBe(false)
  })

  it('r8d2626Line 含文字', () => {
    const key = Object.keys(R8D2626)[0]
    expect(r8d2626Line(key)).toContain(r8d2626Of(key)!.text)
  })
})
