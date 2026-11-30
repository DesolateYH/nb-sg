import { describe, it, expect } from 'vitest'
import { R8D1643, r8d1643Of, r8d1643Line, r8d1643Level, isR8D1643, r8d1643Ids } from '../shared/social/npcR8d1643'

describe('NPC 谨慎识', () => {
  it('每人都有谨慎识记录', () => {
    for (const key of Object.keys(R8D1643)) {
      const v = r8d1643Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1643Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1643)[0]
    const v = r8d1643Of(key)!
    v.text = '污染'
    expect(r8d1643Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1643Of(bad)).toBeNull()
      expect(r8d1643Line(bad)).toBe('')
      expect(r8d1643Level(bad)).toBe(0)
      expect(isR8D1643(bad)).toBe(false)
    }
  })

  it('r8d1643Ids 与表键一致', () => {
    expect(r8d1643Ids()).toEqual(Object.keys(R8D1643))
  })

  it('r8d1643Level / isR8D1643 一致', () => {
    for (const key of Object.keys(R8D1643)) expect(r8d1643Level(key)).toBe(r8d1643Of(key)!.level)
    const hit = Object.keys(R8D1643).find((k) => r8d1643Level(k) >= 3)!
    expect(isR8D1643(hit)).toBe(true)
    expect(isR8D1643('nope')).toBe(false)
  })

  it('r8d1643Line 含文字', () => {
    const key = Object.keys(R8D1643)[0]
    expect(r8d1643Line(key)).toContain(r8d1643Of(key)!.text)
  })
})
