import { describe, it, expect } from 'vitest'
import { R8D1731, r8d1731Of, r8d1731Line, r8d1731Level, isR8D1731, r8d1731Ids } from '../shared/social/npcR8d1731'

describe('NPC 热忱品', () => {
  it('每人都有热忱品记录', () => {
    for (const key of Object.keys(R8D1731)) {
      const v = r8d1731Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1731Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1731)[0]
    const v = r8d1731Of(key)!
    v.text = '污染'
    expect(r8d1731Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1731Of(bad)).toBeNull()
      expect(r8d1731Line(bad)).toBe('')
      expect(r8d1731Level(bad)).toBe(0)
      expect(isR8D1731(bad)).toBe(false)
    }
  })

  it('r8d1731Ids 与表键一致', () => {
    expect(r8d1731Ids()).toEqual(Object.keys(R8D1731))
  })

  it('r8d1731Level / isR8D1731 一致', () => {
    for (const key of Object.keys(R8D1731)) expect(r8d1731Level(key)).toBe(r8d1731Of(key)!.level)
    const hit = Object.keys(R8D1731).find((k) => r8d1731Level(k) >= 1)!
    expect(isR8D1731(hit)).toBe(true)
    expect(isR8D1731('nope')).toBe(false)
  })

  it('r8d1731Line 含文字', () => {
    const key = Object.keys(R8D1731)[0]
    expect(r8d1731Line(key)).toContain(r8d1731Of(key)!.text)
  })
})
