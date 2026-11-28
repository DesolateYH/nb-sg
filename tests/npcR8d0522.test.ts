import { describe, it, expect } from 'vitest'
import { R8D0522, r8d0522Of, r8d0522Line, r8d0522Level, isR8D0522, r8d0522Ids } from '../shared/social/npcR8d0522'

describe('NPC 严谨神', () => {
  it('每人都有严谨神记录', () => {
    for (const key of Object.keys(R8D0522)) {
      const v = r8d0522Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0522Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0522)[0]
    const v = r8d0522Of(key)!
    v.text = '污染'
    expect(r8d0522Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0522Of(bad)).toBeNull()
      expect(r8d0522Line(bad)).toBe('')
      expect(r8d0522Level(bad)).toBe(0)
      expect(isR8D0522(bad)).toBe(false)
    }
  })

  it('r8d0522Ids 与表键一致', () => {
    expect(r8d0522Ids()).toEqual(Object.keys(R8D0522))
  })

  it('r8d0522Level / isR8D0522 一致', () => {
    for (const key of Object.keys(R8D0522)) expect(r8d0522Level(key)).toBe(r8d0522Of(key)!.level)
    const hit = Object.keys(R8D0522).find((k) => r8d0522Level(k) >= 2)!
    expect(isR8D0522(hit)).toBe(true)
    expect(isR8D0522('nope')).toBe(false)
  })

  it('r8d0522Line 含文字', () => {
    const key = Object.keys(R8D0522)[0]
    expect(r8d0522Line(key)).toContain(r8d0522Of(key)!.text)
  })
})
