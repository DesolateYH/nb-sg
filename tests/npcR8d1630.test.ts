import { describe, it, expect } from 'vitest'
import { R8D1630, r8d1630Of, r8d1630Line, r8d1630Level, isR8D1630, r8d1630Ids } from '../shared/social/npcR8d1630'

describe('NPC 诚恳识', () => {
  it('每人都有诚恳识记录', () => {
    for (const key of Object.keys(R8D1630)) {
      const v = r8d1630Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1630Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1630)[0]
    const v = r8d1630Of(key)!
    v.text = '污染'
    expect(r8d1630Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1630Of(bad)).toBeNull()
      expect(r8d1630Line(bad)).toBe('')
      expect(r8d1630Level(bad)).toBe(0)
      expect(isR8D1630(bad)).toBe(false)
    }
  })

  it('r8d1630Ids 与表键一致', () => {
    expect(r8d1630Ids()).toEqual(Object.keys(R8D1630))
  })

  it('r8d1630Level / isR8D1630 一致', () => {
    for (const key of Object.keys(R8D1630)) expect(r8d1630Level(key)).toBe(r8d1630Of(key)!.level)
    const hit = Object.keys(R8D1630).find((k) => r8d1630Level(k) >= 5)!
    expect(isR8D1630(hit)).toBe(true)
    expect(isR8D1630('nope')).toBe(false)
  })

  it('r8d1630Line 含文字', () => {
    const key = Object.keys(R8D1630)[0]
    expect(r8d1630Line(key)).toContain(r8d1630Of(key)!.text)
  })
})
