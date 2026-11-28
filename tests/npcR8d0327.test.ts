import { describe, it, expect } from 'vitest'
import { R8D0327, r8d0327Of, r8d0327Line, r8d0327Level, isR8D0327, r8d0327Ids } from '../shared/social/npcR8d0327'

describe('NPC 稳重心', () => {
  it('每人都有稳重心记录', () => {
    for (const key of Object.keys(R8D0327)) {
      const v = r8d0327Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0327Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0327)[0]
    const v = r8d0327Of(key)!
    v.text = '污染'
    expect(r8d0327Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0327Of(bad)).toBeNull()
      expect(r8d0327Line(bad)).toBe('')
      expect(r8d0327Level(bad)).toBe(0)
      expect(isR8D0327(bad)).toBe(false)
    }
  })

  it('r8d0327Ids 与表键一致', () => {
    expect(r8d0327Ids()).toEqual(Object.keys(R8D0327))
  })

  it('r8d0327Level / isR8D0327 一致', () => {
    for (const key of Object.keys(R8D0327)) expect(r8d0327Level(key)).toBe(r8d0327Of(key)!.level)
    const hit = Object.keys(R8D0327).find((k) => r8d0327Level(k) >= 2)!
    expect(isR8D0327(hit)).toBe(true)
    expect(isR8D0327('nope')).toBe(false)
  })

  it('r8d0327Line 含文字', () => {
    const key = Object.keys(R8D0327)[0]
    expect(r8d0327Line(key)).toContain(r8d0327Of(key)!.text)
  })
})
