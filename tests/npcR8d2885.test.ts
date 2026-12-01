import { describe, it, expect } from 'vitest'
import { R8D2885, r8d2885Of, r8d2885Line, r8d2885Level, isR8D2885, r8d2885Ids } from '../shared/social/npcR8d2885'

describe('NPC 节俭肃', () => {
  it('每人都有节俭肃记录', () => {
    for (const key of Object.keys(R8D2885)) {
      const v = r8d2885Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2885Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2885)[0]
    const v = r8d2885Of(key)!
    v.text = '污染'
    expect(r8d2885Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2885Of(bad)).toBeNull()
      expect(r8d2885Line(bad)).toBe('')
      expect(r8d2885Level(bad)).toBe(0)
      expect(isR8D2885(bad)).toBe(false)
    }
  })

  it('r8d2885Ids 与表键一致', () => {
    expect(r8d2885Ids()).toEqual(Object.keys(R8D2885))
  })

  it('r8d2885Level / isR8D2885 一致', () => {
    for (const key of Object.keys(R8D2885)) expect(r8d2885Level(key)).toBe(r8d2885Of(key)!.level)
    const hit = Object.keys(R8D2885).find((k) => r8d2885Level(k) >= 5)!
    expect(isR8D2885(hit)).toBe(true)
    expect(isR8D2885('nope')).toBe(false)
  })

  it('r8d2885Line 含文字', () => {
    const key = Object.keys(R8D2885)[0]
    expect(r8d2885Line(key)).toContain(r8d2885Of(key)!.text)
  })
})
