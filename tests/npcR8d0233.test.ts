import { describe, it, expect } from 'vitest'
import { R8D0233, r8d0233Of, r8d0233Line, r8d0233Level, isR8D0233, r8d0233Ids } from '../shared/social/npcR8d0233'

describe('NPC 开朗性', () => {
  it('每人都有开朗性记录', () => {
    for (const key of Object.keys(R8D0233)) {
      const v = r8d0233Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0233Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0233)[0]
    const v = r8d0233Of(key)!
    v.text = '污染'
    expect(r8d0233Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0233Of(bad)).toBeNull()
      expect(r8d0233Line(bad)).toBe('')
      expect(r8d0233Level(bad)).toBe(0)
      expect(isR8D0233(bad)).toBe(false)
    }
  })

  it('r8d0233Ids 与表键一致', () => {
    expect(r8d0233Ids()).toEqual(Object.keys(R8D0233))
  })

  it('r8d0233Level / isR8D0233 一致', () => {
    for (const key of Object.keys(R8D0233)) expect(r8d0233Level(key)).toBe(r8d0233Of(key)!.level)
    const hit = Object.keys(R8D0233).find((k) => r8d0233Level(k) >= 3)!
    expect(isR8D0233(hit)).toBe(true)
    expect(isR8D0233('nope')).toBe(false)
  })

  it('r8d0233Line 含文字', () => {
    const key = Object.keys(R8D0233)[0]
    expect(r8d0233Line(key)).toContain(r8d0233Of(key)!.text)
  })
})
