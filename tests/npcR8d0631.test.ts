import { describe, it, expect } from 'vitest'
import { R8D0631, r8d0631Of, r8d0631Line, r8d0631Level, isR8D0631, r8d0631Ids } from '../shared/social/npcR8d0631'

describe('NPC 热忱韵', () => {
  it('每人都有热忱韵记录', () => {
    for (const key of Object.keys(R8D0631)) {
      const v = r8d0631Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0631Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0631)[0]
    const v = r8d0631Of(key)!
    v.text = '污染'
    expect(r8d0631Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0631Of(bad)).toBeNull()
      expect(r8d0631Line(bad)).toBe('')
      expect(r8d0631Level(bad)).toBe(0)
      expect(isR8D0631(bad)).toBe(false)
    }
  })

  it('r8d0631Ids 与表键一致', () => {
    expect(r8d0631Ids()).toEqual(Object.keys(R8D0631))
  })

  it('r8d0631Level / isR8D0631 一致', () => {
    for (const key of Object.keys(R8D0631)) expect(r8d0631Level(key)).toBe(r8d0631Of(key)!.level)
    const hit = Object.keys(R8D0631).find((k) => r8d0631Level(k) >= 1)!
    expect(isR8D0631(hit)).toBe(true)
    expect(isR8D0631('nope')).toBe(false)
  })

  it('r8d0631Line 含文字', () => {
    const key = Object.keys(R8D0631)[0]
    expect(r8d0631Line(key)).toContain(r8d0631Of(key)!.text)
  })
})
