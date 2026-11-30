import { describe, it, expect } from 'vitest'
import { R8D1573, r8d1573Of, r8d1573Line, r8d1573Level, isR8D1573, r8d1573Ids } from '../shared/social/npcR8d1573'

describe('NPC 豪迈见', () => {
  it('每人都有豪迈见记录', () => {
    for (const key of Object.keys(R8D1573)) {
      const v = r8d1573Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1573Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1573)[0]
    const v = r8d1573Of(key)!
    v.text = '污染'
    expect(r8d1573Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1573Of(bad)).toBeNull()
      expect(r8d1573Line(bad)).toBe('')
      expect(r8d1573Level(bad)).toBe(0)
      expect(isR8D1573(bad)).toBe(false)
    }
  })

  it('r8d1573Ids 与表键一致', () => {
    expect(r8d1573Ids()).toEqual(Object.keys(R8D1573))
  })

  it('r8d1573Level / isR8D1573 一致', () => {
    for (const key of Object.keys(R8D1573)) expect(r8d1573Level(key)).toBe(r8d1573Of(key)!.level)
    const hit = Object.keys(R8D1573).find((k) => r8d1573Level(k) >= 3)!
    expect(isR8D1573(hit)).toBe(true)
    expect(isR8D1573('nope')).toBe(false)
  })

  it('r8d1573Line 含文字', () => {
    const key = Object.keys(R8D1573)[0]
    expect(r8d1573Line(key)).toContain(r8d1573Of(key)!.text)
  })
})
