import { describe, it, expect } from 'vitest'
import { R8D2291, r8d2291Of, r8d2291Line, r8d2291Level, isR8D2291, r8d2291Ids } from '../shared/social/npcR8d2291'

describe('NPC 负责态', () => {
  it('每人都有负责态记录', () => {
    for (const key of Object.keys(R8D2291)) {
      const v = r8d2291Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2291Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2291)[0]
    const v = r8d2291Of(key)!
    v.text = '污染'
    expect(r8d2291Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2291Of(bad)).toBeNull()
      expect(r8d2291Line(bad)).toBe('')
      expect(r8d2291Level(bad)).toBe(0)
      expect(isR8D2291(bad)).toBe(false)
    }
  })

  it('r8d2291Ids 与表键一致', () => {
    expect(r8d2291Ids()).toEqual(Object.keys(R8D2291))
  })

  it('r8d2291Level / isR8D2291 一致', () => {
    for (const key of Object.keys(R8D2291)) expect(r8d2291Level(key)).toBe(r8d2291Of(key)!.level)
    const hit = Object.keys(R8D2291).find((k) => r8d2291Level(k) >= 1)!
    expect(isR8D2291(hit)).toBe(true)
    expect(isR8D2291('nope')).toBe(false)
  })

  it('r8d2291Line 含文字', () => {
    const key = Object.keys(R8D2291)[0]
    expect(r8d2291Line(key)).toContain(r8d2291Of(key)!.text)
  })
})
