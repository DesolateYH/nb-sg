import { describe, it, expect } from 'vitest'
import { R8D0431, r8d0431Of, r8d0431Line, r8d0431Level, isR8D0431, r8d0431Ids } from '../shared/social/npcR8d0431'

describe('NPC 热忱气', () => {
  it('每人都有热忱气记录', () => {
    for (const key of Object.keys(R8D0431)) {
      const v = r8d0431Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0431Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0431)[0]
    const v = r8d0431Of(key)!
    v.text = '污染'
    expect(r8d0431Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0431Of(bad)).toBeNull()
      expect(r8d0431Line(bad)).toBe('')
      expect(r8d0431Level(bad)).toBe(0)
      expect(isR8D0431(bad)).toBe(false)
    }
  })

  it('r8d0431Ids 与表键一致', () => {
    expect(r8d0431Ids()).toEqual(Object.keys(R8D0431))
  })

  it('r8d0431Level / isR8D0431 一致', () => {
    for (const key of Object.keys(R8D0431)) expect(r8d0431Level(key)).toBe(r8d0431Of(key)!.level)
    const hit = Object.keys(R8D0431).find((k) => r8d0431Level(k) >= 1)!
    expect(isR8D0431(hit)).toBe(true)
    expect(isR8D0431('nope')).toBe(false)
  })

  it('r8d0431Line 含文字', () => {
    const key = Object.keys(R8D0431)[0]
    expect(r8d0431Line(key)).toContain(r8d0431Of(key)!.text)
  })
})
