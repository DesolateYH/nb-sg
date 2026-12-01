import { describe, it, expect } from 'vitest'
import { R8D2468, r8d2468Of, r8d2468Line, r8d2468Level, isR8D2468, r8d2468Ids } from '../shared/social/npcR8d2468'

describe('NPC 勇猛魄', () => {
  it('每人都有勇猛魄记录', () => {
    for (const key of Object.keys(R8D2468)) {
      const v = r8d2468Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2468Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2468)[0]
    const v = r8d2468Of(key)!
    v.text = '污染'
    expect(r8d2468Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2468Of(bad)).toBeNull()
      expect(r8d2468Line(bad)).toBe('')
      expect(r8d2468Level(bad)).toBe(0)
      expect(isR8D2468(bad)).toBe(false)
    }
  })

  it('r8d2468Ids 与表键一致', () => {
    expect(r8d2468Ids()).toEqual(Object.keys(R8D2468))
  })

  it('r8d2468Level / isR8D2468 一致', () => {
    for (const key of Object.keys(R8D2468)) expect(r8d2468Level(key)).toBe(r8d2468Of(key)!.level)
    const hit = Object.keys(R8D2468).find((k) => r8d2468Level(k) >= 3)!
    expect(isR8D2468(hit)).toBe(true)
    expect(isR8D2468('nope')).toBe(false)
  })

  it('r8d2468Line 含文字', () => {
    const key = Object.keys(R8D2468)[0]
    expect(r8d2468Line(key)).toContain(r8d2468Of(key)!.text)
  })
})
