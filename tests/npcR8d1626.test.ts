import { describe, it, expect } from 'vitest'
import { R8D1626, r8d1626Of, r8d1626Line, r8d1626Level, isR8D1626, r8d1626Ids } from '../shared/social/npcR8d1626'

describe('NPC 踏实识', () => {
  it('每人都有踏实识记录', () => {
    for (const key of Object.keys(R8D1626)) {
      const v = r8d1626Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1626Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1626)[0]
    const v = r8d1626Of(key)!
    v.text = '污染'
    expect(r8d1626Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1626Of(bad)).toBeNull()
      expect(r8d1626Line(bad)).toBe('')
      expect(r8d1626Level(bad)).toBe(0)
      expect(isR8D1626(bad)).toBe(false)
    }
  })

  it('r8d1626Ids 与表键一致', () => {
    expect(r8d1626Ids()).toEqual(Object.keys(R8D1626))
  })

  it('r8d1626Level / isR8D1626 一致', () => {
    for (const key of Object.keys(R8D1626)) expect(r8d1626Level(key)).toBe(r8d1626Of(key)!.level)
    const hit = Object.keys(R8D1626).find((k) => r8d1626Level(k) >= 1)!
    expect(isR8D1626(hit)).toBe(true)
    expect(isR8D1626('nope')).toBe(false)
  })

  it('r8d1626Line 含文字', () => {
    const key = Object.keys(R8D1626)[0]
    expect(r8d1626Line(key)).toContain(r8d1626Of(key)!.text)
  })
})
