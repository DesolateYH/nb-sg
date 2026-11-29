import { describe, it, expect } from 'vitest'
import { R8D0643, r8d0643Of, r8d0643Line, r8d0643Level, isR8D0643, r8d0643Ids } from '../shared/social/npcR8d0643'

describe('NPC 谨慎韵', () => {
  it('每人都有谨慎韵记录', () => {
    for (const key of Object.keys(R8D0643)) {
      const v = r8d0643Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0643Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0643)[0]
    const v = r8d0643Of(key)!
    v.text = '污染'
    expect(r8d0643Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0643Of(bad)).toBeNull()
      expect(r8d0643Line(bad)).toBe('')
      expect(r8d0643Level(bad)).toBe(0)
      expect(isR8D0643(bad)).toBe(false)
    }
  })

  it('r8d0643Ids 与表键一致', () => {
    expect(r8d0643Ids()).toEqual(Object.keys(R8D0643))
  })

  it('r8d0643Level / isR8D0643 一致', () => {
    for (const key of Object.keys(R8D0643)) expect(r8d0643Level(key)).toBe(r8d0643Of(key)!.level)
    const hit = Object.keys(R8D0643).find((k) => r8d0643Level(k) >= 3)!
    expect(isR8D0643(hit)).toBe(true)
    expect(isR8D0643('nope')).toBe(false)
  })

  it('r8d0643Line 含文字', () => {
    const key = Object.keys(R8D0643)[0]
    expect(r8d0643Line(key)).toContain(r8d0643Of(key)!.text)
  })
})
