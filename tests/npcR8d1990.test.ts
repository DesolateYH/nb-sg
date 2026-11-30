import { describe, it, expect } from 'vitest'
import { R8D1990, r8d1990Of, r8d1990Line, r8d1990Level, isR8D1990, r8d1990Ids } from '../shared/social/npcR8d1990'

describe('NPC 守时怀', () => {
  it('每人都有守时怀记录', () => {
    for (const key of Object.keys(R8D1990)) {
      const v = r8d1990Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1990Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1990)[0]
    const v = r8d1990Of(key)!
    v.text = '污染'
    expect(r8d1990Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1990Of(bad)).toBeNull()
      expect(r8d1990Line(bad)).toBe('')
      expect(r8d1990Level(bad)).toBe(0)
      expect(isR8D1990(bad)).toBe(false)
    }
  })

  it('r8d1990Ids 与表键一致', () => {
    expect(r8d1990Ids()).toEqual(Object.keys(R8D1990))
  })

  it('r8d1990Level / isR8D1990 一致', () => {
    for (const key of Object.keys(R8D1990)) expect(r8d1990Level(key)).toBe(r8d1990Of(key)!.level)
    const hit = Object.keys(R8D1990).find((k) => r8d1990Level(k) >= 5)!
    expect(isR8D1990(hit)).toBe(true)
    expect(isR8D1990('nope')).toBe(false)
  })

  it('r8d1990Line 含文字', () => {
    const key = Object.keys(R8D1990)[0]
    expect(r8d1990Line(key)).toContain(r8d1990Of(key)!.text)
  })
})
