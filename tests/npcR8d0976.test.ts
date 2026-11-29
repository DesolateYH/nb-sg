import { describe, it, expect } from 'vitest'
import { R8D0976, r8d0976Of, r8d0976Line, r8d0976Level, isR8D0976, r8d0976Ids } from '../shared/social/npcR8d0976'

describe('NPC 直率锋', () => {
  it('每人都有直率锋记录', () => {
    for (const key of Object.keys(R8D0976)) {
      const v = r8d0976Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0976Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0976)[0]
    const v = r8d0976Of(key)!
    v.text = '污染'
    expect(r8d0976Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0976Of(bad)).toBeNull()
      expect(r8d0976Line(bad)).toBe('')
      expect(r8d0976Level(bad)).toBe(0)
      expect(isR8D0976(bad)).toBe(false)
    }
  })

  it('r8d0976Ids 与表键一致', () => {
    expect(r8d0976Ids()).toEqual(Object.keys(R8D0976))
  })

  it('r8d0976Level / isR8D0976 一致', () => {
    for (const key of Object.keys(R8D0976)) expect(r8d0976Level(key)).toBe(r8d0976Of(key)!.level)
    const hit = Object.keys(R8D0976).find((k) => r8d0976Level(k) >= 1)!
    expect(isR8D0976(hit)).toBe(true)
    expect(isR8D0976('nope')).toBe(false)
  })

  it('r8d0976Line 含文字', () => {
    const key = Object.keys(R8D0976)[0]
    expect(r8d0976Line(key)).toContain(r8d0976Of(key)!.text)
  })
})
