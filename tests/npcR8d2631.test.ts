import { describe, it, expect } from 'vitest'
import { R8D2631, r8d2631Of, r8d2631Line, r8d2631Level, isR8D2631, r8d2631Ids } from '../shared/social/npcR8d2631'

describe('NPC 热忱韧', () => {
  it('每人都有热忱韧记录', () => {
    for (const key of Object.keys(R8D2631)) {
      const v = r8d2631Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2631Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2631)[0]
    const v = r8d2631Of(key)!
    v.text = '污染'
    expect(r8d2631Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2631Of(bad)).toBeNull()
      expect(r8d2631Line(bad)).toBe('')
      expect(r8d2631Level(bad)).toBe(0)
      expect(isR8D2631(bad)).toBe(false)
    }
  })

  it('r8d2631Ids 与表键一致', () => {
    expect(r8d2631Ids()).toEqual(Object.keys(R8D2631))
  })

  it('r8d2631Level / isR8D2631 一致', () => {
    for (const key of Object.keys(R8D2631)) expect(r8d2631Level(key)).toBe(r8d2631Of(key)!.level)
    const hit = Object.keys(R8D2631).find((k) => r8d2631Level(k) >= 1)!
    expect(isR8D2631(hit)).toBe(true)
    expect(isR8D2631('nope')).toBe(false)
  })

  it('r8d2631Line 含文字', () => {
    const key = Object.keys(R8D2631)[0]
    expect(r8d2631Line(key)).toContain(r8d2631Of(key)!.text)
  })
})
