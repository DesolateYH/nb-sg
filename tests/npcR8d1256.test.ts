import { describe, it, expect } from 'vitest'
import { R8D1256, r8d1256Of, r8d1256Line, r8d1256Level, isR8D1256, r8d1256Ids } from '../shared/social/npcR8d1256'

describe('NPC 仁厚意', () => {
  it('每人都有仁厚意记录', () => {
    for (const key of Object.keys(R8D1256)) {
      const v = r8d1256Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1256Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1256)[0]
    const v = r8d1256Of(key)!
    v.text = '污染'
    expect(r8d1256Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1256Of(bad)).toBeNull()
      expect(r8d1256Line(bad)).toBe('')
      expect(r8d1256Level(bad)).toBe(0)
      expect(isR8D1256(bad)).toBe(false)
    }
  })

  it('r8d1256Ids 与表键一致', () => {
    expect(r8d1256Ids()).toEqual(Object.keys(R8D1256))
  })

  it('r8d1256Level / isR8D1256 一致', () => {
    for (const key of Object.keys(R8D1256)) expect(r8d1256Level(key)).toBe(r8d1256Of(key)!.level)
    const hit = Object.keys(R8D1256).find((k) => r8d1256Level(k) >= 1)!
    expect(isR8D1256(hit)).toBe(true)
    expect(isR8D1256('nope')).toBe(false)
  })

  it('r8d1256Line 含文字', () => {
    const key = Object.keys(R8D1256)[0]
    expect(r8d1256Line(key)).toContain(r8d1256Of(key)!.text)
  })
})
