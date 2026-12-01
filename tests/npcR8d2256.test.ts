import { describe, it, expect } from 'vitest'
import { R8D2256, r8d2256Of, r8d2256Line, r8d2256Level, isR8D2256, r8d2256Ids } from '../shared/social/npcR8d2256'

describe('NPC 仁厚态', () => {
  it('每人都有仁厚态记录', () => {
    for (const key of Object.keys(R8D2256)) {
      const v = r8d2256Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2256Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2256)[0]
    const v = r8d2256Of(key)!
    v.text = '污染'
    expect(r8d2256Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2256Of(bad)).toBeNull()
      expect(r8d2256Line(bad)).toBe('')
      expect(r8d2256Level(bad)).toBe(0)
      expect(isR8D2256(bad)).toBe(false)
    }
  })

  it('r8d2256Ids 与表键一致', () => {
    expect(r8d2256Ids()).toEqual(Object.keys(R8D2256))
  })

  it('r8d2256Level / isR8D2256 一致', () => {
    for (const key of Object.keys(R8D2256)) expect(r8d2256Level(key)).toBe(r8d2256Of(key)!.level)
    const hit = Object.keys(R8D2256).find((k) => r8d2256Level(k) >= 1)!
    expect(isR8D2256(hit)).toBe(true)
    expect(isR8D2256('nope')).toBe(false)
  })

  it('r8d2256Line 含文字', () => {
    const key = Object.keys(R8D2256)[0]
    expect(r8d2256Line(key)).toContain(r8d2256Of(key)!.text)
  })
})
