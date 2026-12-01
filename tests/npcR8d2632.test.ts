import { describe, it, expect } from 'vitest'
import { R8D2632, r8d2632Of, r8d2632Line, r8d2632Level, isR8D2632, r8d2632Ids } from '../shared/social/npcR8d2632'

describe('NPC 热情韧', () => {
  it('每人都有热情韧记录', () => {
    for (const key of Object.keys(R8D2632)) {
      const v = r8d2632Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2632Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2632)[0]
    const v = r8d2632Of(key)!
    v.text = '污染'
    expect(r8d2632Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2632Of(bad)).toBeNull()
      expect(r8d2632Line(bad)).toBe('')
      expect(r8d2632Level(bad)).toBe(0)
      expect(isR8D2632(bad)).toBe(false)
    }
  })

  it('r8d2632Ids 与表键一致', () => {
    expect(r8d2632Ids()).toEqual(Object.keys(R8D2632))
  })

  it('r8d2632Level / isR8D2632 一致', () => {
    for (const key of Object.keys(R8D2632)) expect(r8d2632Level(key)).toBe(r8d2632Of(key)!.level)
    const hit = Object.keys(R8D2632).find((k) => r8d2632Level(k) >= 2)!
    expect(isR8D2632(hit)).toBe(true)
    expect(isR8D2632('nope')).toBe(false)
  })

  it('r8d2632Line 含文字', () => {
    const key = Object.keys(R8D2632)[0]
    expect(r8d2632Line(key)).toContain(r8d2632Of(key)!.text)
  })
})
