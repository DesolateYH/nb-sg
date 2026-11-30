import { describe, it, expect } from 'vitest'
import { R8D1233, r8d1233Of, r8d1233Line, r8d1233Level, isR8D1233, r8d1233Ids } from '../shared/social/npcR8d1233'

describe('NPC 开朗意', () => {
  it('每人都有开朗意记录', () => {
    for (const key of Object.keys(R8D1233)) {
      const v = r8d1233Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1233Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1233)[0]
    const v = r8d1233Of(key)!
    v.text = '污染'
    expect(r8d1233Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1233Of(bad)).toBeNull()
      expect(r8d1233Line(bad)).toBe('')
      expect(r8d1233Level(bad)).toBe(0)
      expect(isR8D1233(bad)).toBe(false)
    }
  })

  it('r8d1233Ids 与表键一致', () => {
    expect(r8d1233Ids()).toEqual(Object.keys(R8D1233))
  })

  it('r8d1233Level / isR8D1233 一致', () => {
    for (const key of Object.keys(R8D1233)) expect(r8d1233Level(key)).toBe(r8d1233Of(key)!.level)
    const hit = Object.keys(R8D1233).find((k) => r8d1233Level(k) >= 3)!
    expect(isR8D1233(hit)).toBe(true)
    expect(isR8D1233('nope')).toBe(false)
  })

  it('r8d1233Line 含文字', () => {
    const key = Object.keys(R8D1233)[0]
    expect(r8d1233Line(key)).toContain(r8d1233Of(key)!.text)
  })
})
