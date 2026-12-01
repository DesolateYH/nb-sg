import { describe, it, expect } from 'vitest'
import { R8D2991, r8d2991Of, r8d2991Line, r8d2991Level, isR8D2991, r8d2991Ids } from '../shared/social/npcR8d2991'

describe('NPC 负责穆', () => {
  it('每人都有负责穆记录', () => {
    for (const key of Object.keys(R8D2991)) {
      const v = r8d2991Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2991Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2991)[0]
    const v = r8d2991Of(key)!
    v.text = '污染'
    expect(r8d2991Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2991Of(bad)).toBeNull()
      expect(r8d2991Line(bad)).toBe('')
      expect(r8d2991Level(bad)).toBe(0)
      expect(isR8D2991(bad)).toBe(false)
    }
  })

  it('r8d2991Ids 与表键一致', () => {
    expect(r8d2991Ids()).toEqual(Object.keys(R8D2991))
  })

  it('r8d2991Level / isR8D2991 一致', () => {
    for (const key of Object.keys(R8D2991)) expect(r8d2991Level(key)).toBe(r8d2991Of(key)!.level)
    const hit = Object.keys(R8D2991).find((k) => r8d2991Level(k) >= 1)!
    expect(isR8D2991(hit)).toBe(true)
    expect(isR8D2991('nope')).toBe(false)
  })

  it('r8d2991Line 含文字', () => {
    const key = Object.keys(R8D2991)[0]
    expect(r8d2991Line(key)).toContain(r8d2991Of(key)!.text)
  })
})
