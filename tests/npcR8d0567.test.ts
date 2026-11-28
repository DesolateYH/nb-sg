import { describe, it, expect } from 'vitest'
import { R8D0567, r8d0567Of, r8d0567Line, r8d0567Level, isR8D0567, r8d0567Ids } from '../shared/social/npcR8d0567'

describe('NPC 自立神', () => {
  it('每人都有自立神记录', () => {
    for (const key of Object.keys(R8D0567)) {
      const v = r8d0567Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0567Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0567)[0]
    const v = r8d0567Of(key)!
    v.text = '污染'
    expect(r8d0567Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0567Of(bad)).toBeNull()
      expect(r8d0567Line(bad)).toBe('')
      expect(r8d0567Level(bad)).toBe(0)
      expect(isR8D0567(bad)).toBe(false)
    }
  })

  it('r8d0567Ids 与表键一致', () => {
    expect(r8d0567Ids()).toEqual(Object.keys(R8D0567))
  })

  it('r8d0567Level / isR8D0567 一致', () => {
    for (const key of Object.keys(R8D0567)) expect(r8d0567Level(key)).toBe(r8d0567Of(key)!.level)
    const hit = Object.keys(R8D0567).find((k) => r8d0567Level(k) >= 2)!
    expect(isR8D0567(hit)).toBe(true)
    expect(isR8D0567('nope')).toBe(false)
  })

  it('r8d0567Line 含文字', () => {
    const key = Object.keys(R8D0567)[0]
    expect(r8d0567Line(key)).toContain(r8d0567Of(key)!.text)
  })
})
