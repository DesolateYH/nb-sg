import { describe, it, expect } from 'vitest'
import { R8D0632, r8d0632Of, r8d0632Line, r8d0632Level, isR8D0632, r8d0632Ids } from '../shared/social/npcR8d0632'

describe('NPC 热情韵', () => {
  it('每人都有热情韵记录', () => {
    for (const key of Object.keys(R8D0632)) {
      const v = r8d0632Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0632Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0632)[0]
    const v = r8d0632Of(key)!
    v.text = '污染'
    expect(r8d0632Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0632Of(bad)).toBeNull()
      expect(r8d0632Line(bad)).toBe('')
      expect(r8d0632Level(bad)).toBe(0)
      expect(isR8D0632(bad)).toBe(false)
    }
  })

  it('r8d0632Ids 与表键一致', () => {
    expect(r8d0632Ids()).toEqual(Object.keys(R8D0632))
  })

  it('r8d0632Level / isR8D0632 一致', () => {
    for (const key of Object.keys(R8D0632)) expect(r8d0632Level(key)).toBe(r8d0632Of(key)!.level)
    const hit = Object.keys(R8D0632).find((k) => r8d0632Level(k) >= 2)!
    expect(isR8D0632(hit)).toBe(true)
    expect(isR8D0632('nope')).toBe(false)
  })

  it('r8d0632Line 含文字', () => {
    const key = Object.keys(R8D0632)[0]
    expect(r8d0632Line(key)).toContain(r8d0632Of(key)!.text)
  })
})
