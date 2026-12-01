import { describe, it, expect } from 'vitest'
import { R8D2573, r8d2573Of, r8d2573Line, r8d2573Level, isR8D2573, r8d2573Ids } from '../shared/social/npcR8d2573'

describe('NPC 豪迈锐', () => {
  it('每人都有豪迈锐记录', () => {
    for (const key of Object.keys(R8D2573)) {
      const v = r8d2573Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2573Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2573)[0]
    const v = r8d2573Of(key)!
    v.text = '污染'
    expect(r8d2573Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2573Of(bad)).toBeNull()
      expect(r8d2573Line(bad)).toBe('')
      expect(r8d2573Level(bad)).toBe(0)
      expect(isR8D2573(bad)).toBe(false)
    }
  })

  it('r8d2573Ids 与表键一致', () => {
    expect(r8d2573Ids()).toEqual(Object.keys(R8D2573))
  })

  it('r8d2573Level / isR8D2573 一致', () => {
    for (const key of Object.keys(R8D2573)) expect(r8d2573Level(key)).toBe(r8d2573Of(key)!.level)
    const hit = Object.keys(R8D2573).find((k) => r8d2573Level(k) >= 3)!
    expect(isR8D2573(hit)).toBe(true)
    expect(isR8D2573('nope')).toBe(false)
  })

  it('r8d2573Line 含文字', () => {
    const key = Object.keys(R8D2573)[0]
    expect(r8d2573Line(key)).toContain(r8d2573Of(key)!.text)
  })
})
