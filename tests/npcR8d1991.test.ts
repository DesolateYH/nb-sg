import { describe, it, expect } from 'vitest'
import { R8D1991, r8d1991Of, r8d1991Line, r8d1991Level, isR8D1991, r8d1991Ids } from '../shared/social/npcR8d1991'

describe('NPC 负责怀', () => {
  it('每人都有负责怀记录', () => {
    for (const key of Object.keys(R8D1991)) {
      const v = r8d1991Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1991Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1991)[0]
    const v = r8d1991Of(key)!
    v.text = '污染'
    expect(r8d1991Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1991Of(bad)).toBeNull()
      expect(r8d1991Line(bad)).toBe('')
      expect(r8d1991Level(bad)).toBe(0)
      expect(isR8D1991(bad)).toBe(false)
    }
  })

  it('r8d1991Ids 与表键一致', () => {
    expect(r8d1991Ids()).toEqual(Object.keys(R8D1991))
  })

  it('r8d1991Level / isR8D1991 一致', () => {
    for (const key of Object.keys(R8D1991)) expect(r8d1991Level(key)).toBe(r8d1991Of(key)!.level)
    const hit = Object.keys(R8D1991).find((k) => r8d1991Level(k) >= 1)!
    expect(isR8D1991(hit)).toBe(true)
    expect(isR8D1991('nope')).toBe(false)
  })

  it('r8d1991Line 含文字', () => {
    const key = Object.keys(R8D1991)[0]
    expect(r8d1991Line(key)).toContain(r8d1991Of(key)!.text)
  })
})
