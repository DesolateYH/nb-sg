import { describe, it, expect } from 'vitest'
import { R8D1830, r8d1830Of, r8d1830Line, r8d1830Level, isR8D1830, r8d1830Ids } from '../shared/social/npcR8d1830'

describe('NPC 诚恳格', () => {
  it('每人都有诚恳格记录', () => {
    for (const key of Object.keys(R8D1830)) {
      const v = r8d1830Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1830Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1830)[0]
    const v = r8d1830Of(key)!
    v.text = '污染'
    expect(r8d1830Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1830Of(bad)).toBeNull()
      expect(r8d1830Line(bad)).toBe('')
      expect(r8d1830Level(bad)).toBe(0)
      expect(isR8D1830(bad)).toBe(false)
    }
  })

  it('r8d1830Ids 与表键一致', () => {
    expect(r8d1830Ids()).toEqual(Object.keys(R8D1830))
  })

  it('r8d1830Level / isR8D1830 一致', () => {
    for (const key of Object.keys(R8D1830)) expect(r8d1830Level(key)).toBe(r8d1830Of(key)!.level)
    const hit = Object.keys(R8D1830).find((k) => r8d1830Level(k) >= 5)!
    expect(isR8D1830(hit)).toBe(true)
    expect(isR8D1830('nope')).toBe(false)
  })

  it('r8d1830Line 含文字', () => {
    const key = Object.keys(R8D1830)[0]
    expect(r8d1830Line(key)).toContain(r8d1830Of(key)!.text)
  })
})
