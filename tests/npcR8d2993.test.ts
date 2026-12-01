import { describe, it, expect } from 'vitest'
import { R8D2993, r8d2993Of, r8d2993Line, r8d2993Level, isR8D2993, r8d2993Ids } from '../shared/social/npcR8d2993'

describe('NPC 无私穆', () => {
  it('每人都有无私穆记录', () => {
    for (const key of Object.keys(R8D2993)) {
      const v = r8d2993Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2993Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2993)[0]
    const v = r8d2993Of(key)!
    v.text = '污染'
    expect(r8d2993Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2993Of(bad)).toBeNull()
      expect(r8d2993Line(bad)).toBe('')
      expect(r8d2993Level(bad)).toBe(0)
      expect(isR8D2993(bad)).toBe(false)
    }
  })

  it('r8d2993Ids 与表键一致', () => {
    expect(r8d2993Ids()).toEqual(Object.keys(R8D2993))
  })

  it('r8d2993Level / isR8D2993 一致', () => {
    for (const key of Object.keys(R8D2993)) expect(r8d2993Level(key)).toBe(r8d2993Of(key)!.level)
    const hit = Object.keys(R8D2993).find((k) => r8d2993Level(k) >= 3)!
    expect(isR8D2993(hit)).toBe(true)
    expect(isR8D2993('nope')).toBe(false)
  })

  it('r8d2993Line 含文字', () => {
    const key = Object.keys(R8D2993)[0]
    expect(r8d2993Line(key)).toContain(r8d2993Of(key)!.text)
  })
})
