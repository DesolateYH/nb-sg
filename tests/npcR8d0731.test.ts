import { describe, it, expect } from 'vitest'
import { R8D0731, r8d0731Of, r8d0731Line, r8d0731Level, isR8D0731, r8d0731Ids } from '../shared/social/npcR8d0731'

describe('NPC 热忱骨', () => {
  it('每人都有热忱骨记录', () => {
    for (const key of Object.keys(R8D0731)) {
      const v = r8d0731Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0731Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0731)[0]
    const v = r8d0731Of(key)!
    v.text = '污染'
    expect(r8d0731Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0731Of(bad)).toBeNull()
      expect(r8d0731Line(bad)).toBe('')
      expect(r8d0731Level(bad)).toBe(0)
      expect(isR8D0731(bad)).toBe(false)
    }
  })

  it('r8d0731Ids 与表键一致', () => {
    expect(r8d0731Ids()).toEqual(Object.keys(R8D0731))
  })

  it('r8d0731Level / isR8D0731 一致', () => {
    for (const key of Object.keys(R8D0731)) expect(r8d0731Level(key)).toBe(r8d0731Of(key)!.level)
    const hit = Object.keys(R8D0731).find((k) => r8d0731Level(k) >= 1)!
    expect(isR8D0731(hit)).toBe(true)
    expect(isR8D0731('nope')).toBe(false)
  })

  it('r8d0731Line 含文字', () => {
    const key = Object.keys(R8D0731)[0]
    expect(r8d0731Line(key)).toContain(r8d0731Of(key)!.text)
  })
})
