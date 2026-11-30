import { describe, it, expect } from 'vitest'
import { R8D1632, r8d1632Of, r8d1632Line, r8d1632Level, isR8D1632, r8d1632Ids } from '../shared/social/npcR8d1632'

describe('NPC 热情识', () => {
  it('每人都有热情识记录', () => {
    for (const key of Object.keys(R8D1632)) {
      const v = r8d1632Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1632Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1632)[0]
    const v = r8d1632Of(key)!
    v.text = '污染'
    expect(r8d1632Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1632Of(bad)).toBeNull()
      expect(r8d1632Line(bad)).toBe('')
      expect(r8d1632Level(bad)).toBe(0)
      expect(isR8D1632(bad)).toBe(false)
    }
  })

  it('r8d1632Ids 与表键一致', () => {
    expect(r8d1632Ids()).toEqual(Object.keys(R8D1632))
  })

  it('r8d1632Level / isR8D1632 一致', () => {
    for (const key of Object.keys(R8D1632)) expect(r8d1632Level(key)).toBe(r8d1632Of(key)!.level)
    const hit = Object.keys(R8D1632).find((k) => r8d1632Level(k) >= 2)!
    expect(isR8D1632(hit)).toBe(true)
    expect(isR8D1632('nope')).toBe(false)
  })

  it('r8d1632Line 含文字', () => {
    const key = Object.keys(R8D1632)[0]
    expect(r8d1632Line(key)).toContain(r8d1632Of(key)!.text)
  })
})
