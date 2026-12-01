import { describe, it, expect } from 'vitest'
import { R8D2731, r8d2731Of, r8d2731Line, r8d2731Level, isR8D2731, r8d2731Ids } from '../shared/social/npcR8d2731'

describe('NPC 热忱朗', () => {
  it('每人都有热忱朗记录', () => {
    for (const key of Object.keys(R8D2731)) {
      const v = r8d2731Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2731Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2731)[0]
    const v = r8d2731Of(key)!
    v.text = '污染'
    expect(r8d2731Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2731Of(bad)).toBeNull()
      expect(r8d2731Line(bad)).toBe('')
      expect(r8d2731Level(bad)).toBe(0)
      expect(isR8D2731(bad)).toBe(false)
    }
  })

  it('r8d2731Ids 与表键一致', () => {
    expect(r8d2731Ids()).toEqual(Object.keys(R8D2731))
  })

  it('r8d2731Level / isR8D2731 一致', () => {
    for (const key of Object.keys(R8D2731)) expect(r8d2731Level(key)).toBe(r8d2731Of(key)!.level)
    const hit = Object.keys(R8D2731).find((k) => r8d2731Level(k) >= 1)!
    expect(isR8D2731(hit)).toBe(true)
    expect(isR8D2731('nope')).toBe(false)
  })

  it('r8d2731Line 含文字', () => {
    const key = Object.keys(R8D2731)[0]
    expect(r8d2731Line(key)).toContain(r8d2731Of(key)!.text)
  })
})
