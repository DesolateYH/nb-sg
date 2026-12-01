import { describe, it, expect } from 'vitest'
import { R8D2840, r8d2840Of, r8d2840Line, r8d2840Level, isR8D2840, r8d2840Ids } from '../shared/social/npcR8d2840'

describe('NPC 亲切肃', () => {
  it('每人都有亲切肃记录', () => {
    for (const key of Object.keys(R8D2840)) {
      const v = r8d2840Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2840Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2840)[0]
    const v = r8d2840Of(key)!
    v.text = '污染'
    expect(r8d2840Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2840Of(bad)).toBeNull()
      expect(r8d2840Line(bad)).toBe('')
      expect(r8d2840Level(bad)).toBe(0)
      expect(isR8D2840(bad)).toBe(false)
    }
  })

  it('r8d2840Ids 与表键一致', () => {
    expect(r8d2840Ids()).toEqual(Object.keys(R8D2840))
  })

  it('r8d2840Level / isR8D2840 一致', () => {
    for (const key of Object.keys(R8D2840)) expect(r8d2840Level(key)).toBe(r8d2840Of(key)!.level)
    const hit = Object.keys(R8D2840).find((k) => r8d2840Level(k) >= 5)!
    expect(isR8D2840(hit)).toBe(true)
    expect(isR8D2840('nope')).toBe(false)
  })

  it('r8d2840Line 含文字', () => {
    const key = Object.keys(R8D2840)[0]
    expect(r8d2840Line(key)).toContain(r8d2840Of(key)!.text)
  })
})
