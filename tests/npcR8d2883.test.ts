import { describe, it, expect } from 'vitest'
import { R8D2883, r8d2883Of, r8d2883Line, r8d2883Level, isR8D2883, r8d2883Ids } from '../shared/social/npcR8d2883'

describe('NPC 勤俭肃', () => {
  it('每人都有勤俭肃记录', () => {
    for (const key of Object.keys(R8D2883)) {
      const v = r8d2883Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2883Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2883)[0]
    const v = r8d2883Of(key)!
    v.text = '污染'
    expect(r8d2883Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2883Of(bad)).toBeNull()
      expect(r8d2883Line(bad)).toBe('')
      expect(r8d2883Level(bad)).toBe(0)
      expect(isR8D2883(bad)).toBe(false)
    }
  })

  it('r8d2883Ids 与表键一致', () => {
    expect(r8d2883Ids()).toEqual(Object.keys(R8D2883))
  })

  it('r8d2883Level / isR8D2883 一致', () => {
    for (const key of Object.keys(R8D2883)) expect(r8d2883Level(key)).toBe(r8d2883Of(key)!.level)
    const hit = Object.keys(R8D2883).find((k) => r8d2883Level(k) >= 3)!
    expect(isR8D2883(hit)).toBe(true)
    expect(isR8D2883('nope')).toBe(false)
  })

  it('r8d2883Line 含文字', () => {
    const key = Object.keys(R8D2883)[0]
    expect(r8d2883Line(key)).toContain(r8d2883Of(key)!.text)
  })
})
