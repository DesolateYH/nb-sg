import { describe, it, expect } from 'vitest'
import { R8D1976, r8d1976Of, r8d1976Line, r8d1976Level, isR8D1976, r8d1976Ids } from '../shared/social/npcR8d1976'

describe('NPC 直率怀', () => {
  it('每人都有直率怀记录', () => {
    for (const key of Object.keys(R8D1976)) {
      const v = r8d1976Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1976Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1976)[0]
    const v = r8d1976Of(key)!
    v.text = '污染'
    expect(r8d1976Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1976Of(bad)).toBeNull()
      expect(r8d1976Line(bad)).toBe('')
      expect(r8d1976Level(bad)).toBe(0)
      expect(isR8D1976(bad)).toBe(false)
    }
  })

  it('r8d1976Ids 与表键一致', () => {
    expect(r8d1976Ids()).toEqual(Object.keys(R8D1976))
  })

  it('r8d1976Level / isR8D1976 一致', () => {
    for (const key of Object.keys(R8D1976)) expect(r8d1976Level(key)).toBe(r8d1976Of(key)!.level)
    const hit = Object.keys(R8D1976).find((k) => r8d1976Level(k) >= 1)!
    expect(isR8D1976(hit)).toBe(true)
    expect(isR8D1976('nope')).toBe(false)
  })

  it('r8d1976Line 含文字', () => {
    const key = Object.keys(R8D1976)[0]
    expect(r8d1976Line(key)).toContain(r8d1976Of(key)!.text)
  })
})
