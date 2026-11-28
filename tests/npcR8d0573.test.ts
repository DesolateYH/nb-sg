import { describe, it, expect } from 'vitest'
import { R8D0573, r8d0573Of, r8d0573Line, r8d0573Level, isR8D0573, r8d0573Ids } from '../shared/social/npcR8d0573'

describe('NPC 豪迈神', () => {
  it('每人都有豪迈神记录', () => {
    for (const key of Object.keys(R8D0573)) {
      const v = r8d0573Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0573Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0573)[0]
    const v = r8d0573Of(key)!
    v.text = '污染'
    expect(r8d0573Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0573Of(bad)).toBeNull()
      expect(r8d0573Line(bad)).toBe('')
      expect(r8d0573Level(bad)).toBe(0)
      expect(isR8D0573(bad)).toBe(false)
    }
  })

  it('r8d0573Ids 与表键一致', () => {
    expect(r8d0573Ids()).toEqual(Object.keys(R8D0573))
  })

  it('r8d0573Level / isR8D0573 一致', () => {
    for (const key of Object.keys(R8D0573)) expect(r8d0573Level(key)).toBe(r8d0573Of(key)!.level)
    const hit = Object.keys(R8D0573).find((k) => r8d0573Level(k) >= 3)!
    expect(isR8D0573(hit)).toBe(true)
    expect(isR8D0573('nope')).toBe(false)
  })

  it('r8d0573Line 含文字', () => {
    const key = Object.keys(R8D0573)[0]
    expect(r8d0573Line(key)).toContain(r8d0573Of(key)!.text)
  })
})
