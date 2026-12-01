import { describe, it, expect } from 'vitest'
import { R8D2643, r8d2643Of, r8d2643Line, r8d2643Level, isR8D2643, r8d2643Ids } from '../shared/social/npcR8d2643'

describe('NPC 谨慎韧', () => {
  it('每人都有谨慎韧记录', () => {
    for (const key of Object.keys(R8D2643)) {
      const v = r8d2643Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2643Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2643)[0]
    const v = r8d2643Of(key)!
    v.text = '污染'
    expect(r8d2643Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2643Of(bad)).toBeNull()
      expect(r8d2643Line(bad)).toBe('')
      expect(r8d2643Level(bad)).toBe(0)
      expect(isR8D2643(bad)).toBe(false)
    }
  })

  it('r8d2643Ids 与表键一致', () => {
    expect(r8d2643Ids()).toEqual(Object.keys(R8D2643))
  })

  it('r8d2643Level / isR8D2643 一致', () => {
    for (const key of Object.keys(R8D2643)) expect(r8d2643Level(key)).toBe(r8d2643Of(key)!.level)
    const hit = Object.keys(R8D2643).find((k) => r8d2643Level(k) >= 3)!
    expect(isR8D2643(hit)).toBe(true)
    expect(isR8D2643('nope')).toBe(false)
  })

  it('r8d2643Line 含文字', () => {
    const key = Object.keys(R8D2643)[0]
    expect(r8d2643Line(key)).toContain(r8d2643Of(key)!.text)
  })
})
