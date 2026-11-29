import { describe, it, expect } from 'vitest'
import { R8D0830, r8d0830Of, r8d0830Line, r8d0830Level, isR8D0830, r8d0830Ids } from '../shared/social/npcR8d0830'

describe('NPC 诚恳胆', () => {
  it('每人都有诚恳胆记录', () => {
    for (const key of Object.keys(R8D0830)) {
      const v = r8d0830Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0830Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0830)[0]
    const v = r8d0830Of(key)!
    v.text = '污染'
    expect(r8d0830Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0830Of(bad)).toBeNull()
      expect(r8d0830Line(bad)).toBe('')
      expect(r8d0830Level(bad)).toBe(0)
      expect(isR8D0830(bad)).toBe(false)
    }
  })

  it('r8d0830Ids 与表键一致', () => {
    expect(r8d0830Ids()).toEqual(Object.keys(R8D0830))
  })

  it('r8d0830Level / isR8D0830 一致', () => {
    for (const key of Object.keys(R8D0830)) expect(r8d0830Level(key)).toBe(r8d0830Of(key)!.level)
    const hit = Object.keys(R8D0830).find((k) => r8d0830Level(k) >= 5)!
    expect(isR8D0830(hit)).toBe(true)
    expect(isR8D0830('nope')).toBe(false)
  })

  it('r8d0830Line 含文字', () => {
    const key = Object.keys(R8D0830)[0]
    expect(r8d0830Line(key)).toContain(r8d0830Of(key)!.text)
  })
})
