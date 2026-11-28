import { describe, it, expect } from 'vitest'
import { R8D0545, r8d0545Of, r8d0545Line, r8d0545Level, isR8D0545, r8d0545Ids } from '../shared/social/npcR8d0545'

describe('NPC 警觉神', () => {
  it('每人都有警觉神记录', () => {
    for (const key of Object.keys(R8D0545)) {
      const v = r8d0545Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0545Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0545)[0]
    const v = r8d0545Of(key)!
    v.text = '污染'
    expect(r8d0545Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0545Of(bad)).toBeNull()
      expect(r8d0545Line(bad)).toBe('')
      expect(r8d0545Level(bad)).toBe(0)
      expect(isR8D0545(bad)).toBe(false)
    }
  })

  it('r8d0545Ids 与表键一致', () => {
    expect(r8d0545Ids()).toEqual(Object.keys(R8D0545))
  })

  it('r8d0545Level / isR8D0545 一致', () => {
    for (const key of Object.keys(R8D0545)) expect(r8d0545Level(key)).toBe(r8d0545Of(key)!.level)
    const hit = Object.keys(R8D0545).find((k) => r8d0545Level(k) >= 5)!
    expect(isR8D0545(hit)).toBe(true)
    expect(isR8D0545('nope')).toBe(false)
  })

  it('r8d0545Line 含文字', () => {
    const key = Object.keys(R8D0545)[0]
    expect(r8d0545Line(key)).toContain(r8d0545Of(key)!.text)
  })
})
