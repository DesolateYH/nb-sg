import { describe, it, expect } from 'vitest'
import { R8D1595, r8d1595Of, r8d1595Line, r8d1595Level, isR8D1595, r8d1595Ids } from '../shared/social/npcR8d1595'

describe('NPC 大方见', () => {
  it('每人都有大方见记录', () => {
    for (const key of Object.keys(R8D1595)) {
      const v = r8d1595Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1595Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1595)[0]
    const v = r8d1595Of(key)!
    v.text = '污染'
    expect(r8d1595Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1595Of(bad)).toBeNull()
      expect(r8d1595Line(bad)).toBe('')
      expect(r8d1595Level(bad)).toBe(0)
      expect(isR8D1595(bad)).toBe(false)
    }
  })

  it('r8d1595Ids 与表键一致', () => {
    expect(r8d1595Ids()).toEqual(Object.keys(R8D1595))
  })

  it('r8d1595Level / isR8D1595 一致', () => {
    for (const key of Object.keys(R8D1595)) expect(r8d1595Level(key)).toBe(r8d1595Of(key)!.level)
    const hit = Object.keys(R8D1595).find((k) => r8d1595Level(k) >= 5)!
    expect(isR8D1595(hit)).toBe(true)
    expect(isR8D1595('nope')).toBe(false)
  })

  it('r8d1595Line 含文字', () => {
    const key = Object.keys(R8D1595)[0]
    expect(r8d1595Line(key)).toContain(r8d1595Of(key)!.text)
  })
})
