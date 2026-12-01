import { describe, it, expect } from 'vitest'
import { R8D2931, r8d2931Of, r8d2931Line, r8d2931Level, isR8D2931, r8d2931Ids } from '../shared/social/npcR8d2931'

describe('NPC 热忱穆', () => {
  it('每人都有热忱穆记录', () => {
    for (const key of Object.keys(R8D2931)) {
      const v = r8d2931Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2931Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2931)[0]
    const v = r8d2931Of(key)!
    v.text = '污染'
    expect(r8d2931Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2931Of(bad)).toBeNull()
      expect(r8d2931Line(bad)).toBe('')
      expect(r8d2931Level(bad)).toBe(0)
      expect(isR8D2931(bad)).toBe(false)
    }
  })

  it('r8d2931Ids 与表键一致', () => {
    expect(r8d2931Ids()).toEqual(Object.keys(R8D2931))
  })

  it('r8d2931Level / isR8D2931 一致', () => {
    for (const key of Object.keys(R8D2931)) expect(r8d2931Level(key)).toBe(r8d2931Of(key)!.level)
    const hit = Object.keys(R8D2931).find((k) => r8d2931Level(k) >= 1)!
    expect(isR8D2931(hit)).toBe(true)
    expect(isR8D2931('nope')).toBe(false)
  })

  it('r8d2931Line 含文字', () => {
    const key = Object.keys(R8D2931)[0]
    expect(r8d2931Line(key)).toContain(r8d2931Of(key)!.text)
  })
})
