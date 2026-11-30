import { describe, it, expect } from 'vitest'
import { R8D2031, r8d2031Of, r8d2031Line, r8d2031Level, isR8D2031, r8d2031Ids } from '../shared/social/npcR8d2031'

describe('NPC 热忱风', () => {
  it('每人都有热忱风记录', () => {
    for (const key of Object.keys(R8D2031)) {
      const v = r8d2031Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2031Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2031)[0]
    const v = r8d2031Of(key)!
    v.text = '污染'
    expect(r8d2031Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2031Of(bad)).toBeNull()
      expect(r8d2031Line(bad)).toBe('')
      expect(r8d2031Level(bad)).toBe(0)
      expect(isR8D2031(bad)).toBe(false)
    }
  })

  it('r8d2031Ids 与表键一致', () => {
    expect(r8d2031Ids()).toEqual(Object.keys(R8D2031))
  })

  it('r8d2031Level / isR8D2031 一致', () => {
    for (const key of Object.keys(R8D2031)) expect(r8d2031Level(key)).toBe(r8d2031Of(key)!.level)
    const hit = Object.keys(R8D2031).find((k) => r8d2031Level(k) >= 1)!
    expect(isR8D2031(hit)).toBe(true)
    expect(isR8D2031('nope')).toBe(false)
  })

  it('r8d2031Line 含文字', () => {
    const key = Object.keys(R8D2031)[0]
    expect(r8d2031Line(key)).toContain(r8d2031Of(key)!.text)
  })
})
