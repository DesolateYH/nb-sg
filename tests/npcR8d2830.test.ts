import { describe, it, expect } from 'vitest'
import { R8D2830, r8d2830Of, r8d2830Line, r8d2830Level, isR8D2830, r8d2830Ids } from '../shared/social/npcR8d2830'

describe('NPC 诚恳肃', () => {
  it('每人都有诚恳肃记录', () => {
    for (const key of Object.keys(R8D2830)) {
      const v = r8d2830Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2830Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2830)[0]
    const v = r8d2830Of(key)!
    v.text = '污染'
    expect(r8d2830Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2830Of(bad)).toBeNull()
      expect(r8d2830Line(bad)).toBe('')
      expect(r8d2830Level(bad)).toBe(0)
      expect(isR8D2830(bad)).toBe(false)
    }
  })

  it('r8d2830Ids 与表键一致', () => {
    expect(r8d2830Ids()).toEqual(Object.keys(R8D2830))
  })

  it('r8d2830Level / isR8D2830 一致', () => {
    for (const key of Object.keys(R8D2830)) expect(r8d2830Level(key)).toBe(r8d2830Of(key)!.level)
    const hit = Object.keys(R8D2830).find((k) => r8d2830Level(k) >= 5)!
    expect(isR8D2830(hit)).toBe(true)
    expect(isR8D2830('nope')).toBe(false)
  })

  it('r8d2830Line 含文字', () => {
    const key = Object.keys(R8D2830)[0]
    expect(r8d2830Line(key)).toContain(r8d2830Of(key)!.text)
  })
})
