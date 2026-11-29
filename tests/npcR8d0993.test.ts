import { describe, it, expect } from 'vitest'
import { R8D0993, r8d0993Of, r8d0993Line, r8d0993Level, isR8D0993, r8d0993Ids } from '../shared/social/npcR8d0993'

describe('NPC 无私锋', () => {
  it('每人都有无私锋记录', () => {
    for (const key of Object.keys(R8D0993)) {
      const v = r8d0993Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0993Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0993)[0]
    const v = r8d0993Of(key)!
    v.text = '污染'
    expect(r8d0993Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0993Of(bad)).toBeNull()
      expect(r8d0993Line(bad)).toBe('')
      expect(r8d0993Level(bad)).toBe(0)
      expect(isR8D0993(bad)).toBe(false)
    }
  })

  it('r8d0993Ids 与表键一致', () => {
    expect(r8d0993Ids()).toEqual(Object.keys(R8D0993))
  })

  it('r8d0993Level / isR8D0993 一致', () => {
    for (const key of Object.keys(R8D0993)) expect(r8d0993Level(key)).toBe(r8d0993Of(key)!.level)
    const hit = Object.keys(R8D0993).find((k) => r8d0993Level(k) >= 3)!
    expect(isR8D0993(hit)).toBe(true)
    expect(isR8D0993('nope')).toBe(false)
  })

  it('r8d0993Line 含文字', () => {
    const key = Object.keys(R8D0993)[0]
    expect(r8d0993Line(key)).toContain(r8d0993Of(key)!.text)
  })
})
