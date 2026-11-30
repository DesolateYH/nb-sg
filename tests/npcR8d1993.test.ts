import { describe, it, expect } from 'vitest'
import { R8D1993, r8d1993Of, r8d1993Line, r8d1993Level, isR8D1993, r8d1993Ids } from '../shared/social/npcR8d1993'

describe('NPC 无私怀', () => {
  it('每人都有无私怀记录', () => {
    for (const key of Object.keys(R8D1993)) {
      const v = r8d1993Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1993Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1993)[0]
    const v = r8d1993Of(key)!
    v.text = '污染'
    expect(r8d1993Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1993Of(bad)).toBeNull()
      expect(r8d1993Line(bad)).toBe('')
      expect(r8d1993Level(bad)).toBe(0)
      expect(isR8D1993(bad)).toBe(false)
    }
  })

  it('r8d1993Ids 与表键一致', () => {
    expect(r8d1993Ids()).toEqual(Object.keys(R8D1993))
  })

  it('r8d1993Level / isR8D1993 一致', () => {
    for (const key of Object.keys(R8D1993)) expect(r8d1993Level(key)).toBe(r8d1993Of(key)!.level)
    const hit = Object.keys(R8D1993).find((k) => r8d1993Level(k) >= 3)!
    expect(isR8D1993(hit)).toBe(true)
    expect(isR8D1993('nope')).toBe(false)
  })

  it('r8d1993Line 含文字', () => {
    const key = Object.keys(R8D1993)[0]
    expect(r8d1993Line(key)).toContain(r8d1993Of(key)!.text)
  })
})
