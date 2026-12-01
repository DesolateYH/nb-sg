import { describe, it, expect } from 'vitest'
import { R8D2828, r8d2828Of, r8d2828Line, r8d2828Level, isR8D2828, r8d2828Ids } from '../shared/social/npcR8d2828'

describe('NPC 老实肃', () => {
  it('每人都有老实肃记录', () => {
    for (const key of Object.keys(R8D2828)) {
      const v = r8d2828Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2828Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2828)[0]
    const v = r8d2828Of(key)!
    v.text = '污染'
    expect(r8d2828Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2828Of(bad)).toBeNull()
      expect(r8d2828Line(bad)).toBe('')
      expect(r8d2828Level(bad)).toBe(0)
      expect(isR8D2828(bad)).toBe(false)
    }
  })

  it('r8d2828Ids 与表键一致', () => {
    expect(r8d2828Ids()).toEqual(Object.keys(R8D2828))
  })

  it('r8d2828Level / isR8D2828 一致', () => {
    for (const key of Object.keys(R8D2828)) expect(r8d2828Level(key)).toBe(r8d2828Of(key)!.level)
    const hit = Object.keys(R8D2828).find((k) => r8d2828Level(k) >= 3)!
    expect(isR8D2828(hit)).toBe(true)
    expect(isR8D2828('nope')).toBe(false)
  })

  it('r8d2828Line 含文字', () => {
    const key = Object.keys(R8D2828)[0]
    expect(r8d2828Line(key)).toContain(r8d2828Of(key)!.text)
  })
})
