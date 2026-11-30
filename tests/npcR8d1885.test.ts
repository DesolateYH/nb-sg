import { describe, it, expect } from 'vitest'
import { R8D1885, r8d1885Of, r8d1885Line, r8d1885Level, isR8D1885, r8d1885Ids } from '../shared/social/npcR8d1885'

describe('NPC 节俭格', () => {
  it('每人都有节俭格记录', () => {
    for (const key of Object.keys(R8D1885)) {
      const v = r8d1885Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1885Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1885)[0]
    const v = r8d1885Of(key)!
    v.text = '污染'
    expect(r8d1885Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1885Of(bad)).toBeNull()
      expect(r8d1885Line(bad)).toBe('')
      expect(r8d1885Level(bad)).toBe(0)
      expect(isR8D1885(bad)).toBe(false)
    }
  })

  it('r8d1885Ids 与表键一致', () => {
    expect(r8d1885Ids()).toEqual(Object.keys(R8D1885))
  })

  it('r8d1885Level / isR8D1885 一致', () => {
    for (const key of Object.keys(R8D1885)) expect(r8d1885Level(key)).toBe(r8d1885Of(key)!.level)
    const hit = Object.keys(R8D1885).find((k) => r8d1885Level(k) >= 5)!
    expect(isR8D1885(hit)).toBe(true)
    expect(isR8D1885('nope')).toBe(false)
  })

  it('r8d1885Line 含文字', () => {
    const key = Object.keys(R8D1885)[0]
    expect(r8d1885Line(key)).toContain(r8d1885Of(key)!.text)
  })
})
