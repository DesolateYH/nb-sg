import { describe, it, expect } from 'vitest'
import { R8D2336, r8d2336Of, r8d2336Line, r8d2336Level, isR8D2336, r8d2336Ids } from '../shared/social/npcR8d2336'

describe('NPC 大度魂', () => {
  it('每人都有大度魂记录', () => {
    for (const key of Object.keys(R8D2336)) {
      const v = r8d2336Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2336Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2336)[0]
    const v = r8d2336Of(key)!
    v.text = '污染'
    expect(r8d2336Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2336Of(bad)).toBeNull()
      expect(r8d2336Line(bad)).toBe('')
      expect(r8d2336Level(bad)).toBe(0)
      expect(isR8D2336(bad)).toBe(false)
    }
  })

  it('r8d2336Ids 与表键一致', () => {
    expect(r8d2336Ids()).toEqual(Object.keys(R8D2336))
  })

  it('r8d2336Level / isR8D2336 一致', () => {
    for (const key of Object.keys(R8D2336)) expect(r8d2336Level(key)).toBe(r8d2336Of(key)!.level)
    const hit = Object.keys(R8D2336).find((k) => r8d2336Level(k) >= 1)!
    expect(isR8D2336(hit)).toBe(true)
    expect(isR8D2336('nope')).toBe(false)
  })

  it('r8d2336Line 含文字', () => {
    const key = Object.keys(R8D2336)[0]
    expect(r8d2336Line(key)).toContain(r8d2336Of(key)!.text)
  })
})
