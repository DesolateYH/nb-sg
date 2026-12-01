import { describe, it, expect } from 'vitest'
import { R8D2327, r8d2327Of, r8d2327Line, r8d2327Level, isR8D2327, r8d2327Ids } from '../shared/social/npcR8d2327'

describe('NPC 稳重魂', () => {
  it('每人都有稳重魂记录', () => {
    for (const key of Object.keys(R8D2327)) {
      const v = r8d2327Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2327Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2327)[0]
    const v = r8d2327Of(key)!
    v.text = '污染'
    expect(r8d2327Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2327Of(bad)).toBeNull()
      expect(r8d2327Line(bad)).toBe('')
      expect(r8d2327Level(bad)).toBe(0)
      expect(isR8D2327(bad)).toBe(false)
    }
  })

  it('r8d2327Ids 与表键一致', () => {
    expect(r8d2327Ids()).toEqual(Object.keys(R8D2327))
  })

  it('r8d2327Level / isR8D2327 一致', () => {
    for (const key of Object.keys(R8D2327)) expect(r8d2327Level(key)).toBe(r8d2327Of(key)!.level)
    const hit = Object.keys(R8D2327).find((k) => r8d2327Level(k) >= 2)!
    expect(isR8D2327(hit)).toBe(true)
    expect(isR8D2327('nope')).toBe(false)
  })

  it('r8d2327Line 含文字', () => {
    const key = Object.keys(R8D2327)[0]
    expect(r8d2327Line(key)).toContain(r8d2327Of(key)!.text)
  })
})
