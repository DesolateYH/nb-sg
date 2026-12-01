import { describe, it, expect } from 'vitest'
import { R8D2853, r8d2853Of, r8d2853Line, r8d2853Level, isR8D2853, r8d2853Ids } from '../shared/social/npcR8d2853'

describe('NPC 刚直肃', () => {
  it('每人都有刚直肃记录', () => {
    for (const key of Object.keys(R8D2853)) {
      const v = r8d2853Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2853Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2853)[0]
    const v = r8d2853Of(key)!
    v.text = '污染'
    expect(r8d2853Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2853Of(bad)).toBeNull()
      expect(r8d2853Line(bad)).toBe('')
      expect(r8d2853Level(bad)).toBe(0)
      expect(isR8D2853(bad)).toBe(false)
    }
  })

  it('r8d2853Ids 与表键一致', () => {
    expect(r8d2853Ids()).toEqual(Object.keys(R8D2853))
  })

  it('r8d2853Level / isR8D2853 一致', () => {
    for (const key of Object.keys(R8D2853)) expect(r8d2853Level(key)).toBe(r8d2853Of(key)!.level)
    const hit = Object.keys(R8D2853).find((k) => r8d2853Level(k) >= 3)!
    expect(isR8D2853(hit)).toBe(true)
    expect(isR8D2853('nope')).toBe(false)
  })

  it('r8d2853Line 含文字', () => {
    const key = Object.keys(R8D2853)[0]
    expect(r8d2853Line(key)).toContain(r8d2853Of(key)!.text)
  })
})
