import { describe, it, expect } from 'vitest'
import { R8D1747, r8d1747Of, r8d1747Line, r8d1747Level, isR8D1747, r8d1747Ids } from '../shared/social/npcR8d1747'

describe('NPC 精明品', () => {
  it('每人都有精明品记录', () => {
    for (const key of Object.keys(R8D1747)) {
      const v = r8d1747Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1747Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1747)[0]
    const v = r8d1747Of(key)!
    v.text = '污染'
    expect(r8d1747Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1747Of(bad)).toBeNull()
      expect(r8d1747Line(bad)).toBe('')
      expect(r8d1747Level(bad)).toBe(0)
      expect(isR8D1747(bad)).toBe(false)
    }
  })

  it('r8d1747Ids 与表键一致', () => {
    expect(r8d1747Ids()).toEqual(Object.keys(R8D1747))
  })

  it('r8d1747Level / isR8D1747 一致', () => {
    for (const key of Object.keys(R8D1747)) expect(r8d1747Level(key)).toBe(r8d1747Of(key)!.level)
    const hit = Object.keys(R8D1747).find((k) => r8d1747Level(k) >= 2)!
    expect(isR8D1747(hit)).toBe(true)
    expect(isR8D1747('nope')).toBe(false)
  })

  it('r8d1747Line 含文字', () => {
    const key = Object.keys(R8D1747)[0]
    expect(r8d1747Line(key)).toContain(r8d1747Of(key)!.text)
  })
})
