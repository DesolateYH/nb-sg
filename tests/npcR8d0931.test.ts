import { describe, it, expect } from 'vitest'
import { R8D0931, r8d0931Of, r8d0931Line, r8d0931Level, isR8D0931, r8d0931Ids } from '../shared/social/npcR8d0931'

describe('NPC 热忱锋', () => {
  it('每人都有热忱锋记录', () => {
    for (const key of Object.keys(R8D0931)) {
      const v = r8d0931Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0931Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0931)[0]
    const v = r8d0931Of(key)!
    v.text = '污染'
    expect(r8d0931Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0931Of(bad)).toBeNull()
      expect(r8d0931Line(bad)).toBe('')
      expect(r8d0931Level(bad)).toBe(0)
      expect(isR8D0931(bad)).toBe(false)
    }
  })

  it('r8d0931Ids 与表键一致', () => {
    expect(r8d0931Ids()).toEqual(Object.keys(R8D0931))
  })

  it('r8d0931Level / isR8D0931 一致', () => {
    for (const key of Object.keys(R8D0931)) expect(r8d0931Level(key)).toBe(r8d0931Of(key)!.level)
    const hit = Object.keys(R8D0931).find((k) => r8d0931Level(k) >= 1)!
    expect(isR8D0931(hit)).toBe(true)
    expect(isR8D0931('nope')).toBe(false)
  })

  it('r8d0931Line 含文字', () => {
    const key = Object.keys(R8D0931)[0]
    expect(r8d0931Line(key)).toContain(r8d0931Of(key)!.text)
  })
})
