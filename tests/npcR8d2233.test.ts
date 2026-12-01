import { describe, it, expect } from 'vitest'
import { R8D2233, r8d2233Of, r8d2233Line, r8d2233Level, isR8D2233, r8d2233Ids } from '../shared/social/npcR8d2233'

describe('NPC 开朗态', () => {
  it('每人都有开朗态记录', () => {
    for (const key of Object.keys(R8D2233)) {
      const v = r8d2233Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2233Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2233)[0]
    const v = r8d2233Of(key)!
    v.text = '污染'
    expect(r8d2233Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2233Of(bad)).toBeNull()
      expect(r8d2233Line(bad)).toBe('')
      expect(r8d2233Level(bad)).toBe(0)
      expect(isR8D2233(bad)).toBe(false)
    }
  })

  it('r8d2233Ids 与表键一致', () => {
    expect(r8d2233Ids()).toEqual(Object.keys(R8D2233))
  })

  it('r8d2233Level / isR8D2233 一致', () => {
    for (const key of Object.keys(R8D2233)) expect(r8d2233Level(key)).toBe(r8d2233Of(key)!.level)
    const hit = Object.keys(R8D2233).find((k) => r8d2233Level(k) >= 3)!
    expect(isR8D2233(hit)).toBe(true)
    expect(isR8D2233('nope')).toBe(false)
  })

  it('r8d2233Line 含文字', () => {
    const key = Object.keys(R8D2233)[0]
    expect(r8d2233Line(key)).toContain(r8d2233Of(key)!.text)
  })
})
