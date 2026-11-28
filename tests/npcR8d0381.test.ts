import { describe, it, expect } from 'vitest'
import { R8D0381, r8d0381Of, r8d0381Line, r8d0381Level, isR8D0381, r8d0381Ids } from '../shared/social/npcR8d0381'

describe('NPC 体贴心', () => {
  it('每人都有体贴心记录', () => {
    for (const key of Object.keys(R8D0381)) {
      const v = r8d0381Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0381Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0381)[0]
    const v = r8d0381Of(key)!
    v.text = '污染'
    expect(r8d0381Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0381Of(bad)).toBeNull()
      expect(r8d0381Line(bad)).toBe('')
      expect(r8d0381Level(bad)).toBe(0)
      expect(isR8D0381(bad)).toBe(false)
    }
  })

  it('r8d0381Ids 与表键一致', () => {
    expect(r8d0381Ids()).toEqual(Object.keys(R8D0381))
  })

  it('r8d0381Level / isR8D0381 一致', () => {
    for (const key of Object.keys(R8D0381)) expect(r8d0381Level(key)).toBe(r8d0381Of(key)!.level)
    const hit = Object.keys(R8D0381).find((k) => r8d0381Level(k) >= 1)!
    expect(isR8D0381(hit)).toBe(true)
    expect(isR8D0381('nope')).toBe(false)
  })

  it('r8d0381Line 含文字', () => {
    const key = Object.keys(R8D0381)[0]
    expect(r8d0381Line(key)).toContain(r8d0381Of(key)!.text)
  })
})
