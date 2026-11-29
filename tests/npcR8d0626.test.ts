import { describe, it, expect } from 'vitest'
import { R8D0626, r8d0626Of, r8d0626Line, r8d0626Level, isR8D0626, r8d0626Ids } from '../shared/social/npcR8d0626'

describe('NPC 踏实韵', () => {
  it('每人都有踏实韵记录', () => {
    for (const key of Object.keys(R8D0626)) {
      const v = r8d0626Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0626Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0626)[0]
    const v = r8d0626Of(key)!
    v.text = '污染'
    expect(r8d0626Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0626Of(bad)).toBeNull()
      expect(r8d0626Line(bad)).toBe('')
      expect(r8d0626Level(bad)).toBe(0)
      expect(isR8D0626(bad)).toBe(false)
    }
  })

  it('r8d0626Ids 与表键一致', () => {
    expect(r8d0626Ids()).toEqual(Object.keys(R8D0626))
  })

  it('r8d0626Level / isR8D0626 一致', () => {
    for (const key of Object.keys(R8D0626)) expect(r8d0626Level(key)).toBe(r8d0626Of(key)!.level)
    const hit = Object.keys(R8D0626).find((k) => r8d0626Level(k) >= 1)!
    expect(isR8D0626(hit)).toBe(true)
    expect(isR8D0626('nope')).toBe(false)
  })

  it('r8d0626Line 含文字', () => {
    const key = Object.keys(R8D0626)[0]
    expect(r8d0626Line(key)).toContain(r8d0626Of(key)!.text)
  })
})
