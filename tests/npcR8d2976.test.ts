import { describe, it, expect } from 'vitest'
import { R8D2976, r8d2976Of, r8d2976Line, r8d2976Level, isR8D2976, r8d2976Ids } from '../shared/social/npcR8d2976'

describe('NPC 直率穆', () => {
  it('每人都有直率穆记录', () => {
    for (const key of Object.keys(R8D2976)) {
      const v = r8d2976Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2976Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2976)[0]
    const v = r8d2976Of(key)!
    v.text = '污染'
    expect(r8d2976Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2976Of(bad)).toBeNull()
      expect(r8d2976Line(bad)).toBe('')
      expect(r8d2976Level(bad)).toBe(0)
      expect(isR8D2976(bad)).toBe(false)
    }
  })

  it('r8d2976Ids 与表键一致', () => {
    expect(r8d2976Ids()).toEqual(Object.keys(R8D2976))
  })

  it('r8d2976Level / isR8D2976 一致', () => {
    for (const key of Object.keys(R8D2976)) expect(r8d2976Level(key)).toBe(r8d2976Of(key)!.level)
    const hit = Object.keys(R8D2976).find((k) => r8d2976Level(k) >= 1)!
    expect(isR8D2976(hit)).toBe(true)
    expect(isR8D2976('nope')).toBe(false)
  })

  it('r8d2976Line 含文字', () => {
    const key = Object.keys(R8D2976)[0]
    expect(r8d2976Line(key)).toContain(r8d2976Of(key)!.text)
  })
})
