import { describe, it, expect } from 'vitest'
import { R8D0595, r8d0595Of, r8d0595Line, r8d0595Level, isR8D0595, r8d0595Ids } from '../shared/social/npcR8d0595'

describe('NPC 大方神', () => {
  it('每人都有大方神记录', () => {
    for (const key of Object.keys(R8D0595)) {
      const v = r8d0595Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0595Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0595)[0]
    const v = r8d0595Of(key)!
    v.text = '污染'
    expect(r8d0595Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0595Of(bad)).toBeNull()
      expect(r8d0595Line(bad)).toBe('')
      expect(r8d0595Level(bad)).toBe(0)
      expect(isR8D0595(bad)).toBe(false)
    }
  })

  it('r8d0595Ids 与表键一致', () => {
    expect(r8d0595Ids()).toEqual(Object.keys(R8D0595))
  })

  it('r8d0595Level / isR8D0595 一致', () => {
    for (const key of Object.keys(R8D0595)) expect(r8d0595Level(key)).toBe(r8d0595Of(key)!.level)
    const hit = Object.keys(R8D0595).find((k) => r8d0595Level(k) >= 5)!
    expect(isR8D0595(hit)).toBe(true)
    expect(isR8D0595('nope')).toBe(false)
  })

  it('r8d0595Line 含文字', () => {
    const key = Object.keys(R8D0595)[0]
    expect(r8d0595Line(key)).toContain(r8d0595Of(key)!.text)
  })
})
