import { describe, it, expect } from 'vitest'
import { R8D0991, r8d0991Of, r8d0991Line, r8d0991Level, isR8D0991, r8d0991Ids } from '../shared/social/npcR8d0991'

describe('NPC 负责锋', () => {
  it('每人都有负责锋记录', () => {
    for (const key of Object.keys(R8D0991)) {
      const v = r8d0991Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0991Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0991)[0]
    const v = r8d0991Of(key)!
    v.text = '污染'
    expect(r8d0991Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0991Of(bad)).toBeNull()
      expect(r8d0991Line(bad)).toBe('')
      expect(r8d0991Level(bad)).toBe(0)
      expect(isR8D0991(bad)).toBe(false)
    }
  })

  it('r8d0991Ids 与表键一致', () => {
    expect(r8d0991Ids()).toEqual(Object.keys(R8D0991))
  })

  it('r8d0991Level / isR8D0991 一致', () => {
    for (const key of Object.keys(R8D0991)) expect(r8d0991Level(key)).toBe(r8d0991Of(key)!.level)
    const hit = Object.keys(R8D0991).find((k) => r8d0991Level(k) >= 1)!
    expect(isR8D0991(hit)).toBe(true)
    expect(isR8D0991('nope')).toBe(false)
  })

  it('r8d0991Line 含文字', () => {
    const key = Object.keys(R8D0991)[0]
    expect(r8d0991Line(key)).toContain(r8d0991Of(key)!.text)
  })
})
