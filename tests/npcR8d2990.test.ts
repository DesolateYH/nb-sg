import { describe, it, expect } from 'vitest'
import { R8D2990, r8d2990Of, r8d2990Line, r8d2990Level, isR8D2990, r8d2990Ids } from '../shared/social/npcR8d2990'

describe('NPC 守时穆', () => {
  it('每人都有守时穆记录', () => {
    for (const key of Object.keys(R8D2990)) {
      const v = r8d2990Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2990Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2990)[0]
    const v = r8d2990Of(key)!
    v.text = '污染'
    expect(r8d2990Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2990Of(bad)).toBeNull()
      expect(r8d2990Line(bad)).toBe('')
      expect(r8d2990Level(bad)).toBe(0)
      expect(isR8D2990(bad)).toBe(false)
    }
  })

  it('r8d2990Ids 与表键一致', () => {
    expect(r8d2990Ids()).toEqual(Object.keys(R8D2990))
  })

  it('r8d2990Level / isR8D2990 一致', () => {
    for (const key of Object.keys(R8D2990)) expect(r8d2990Level(key)).toBe(r8d2990Of(key)!.level)
    const hit = Object.keys(R8D2990).find((k) => r8d2990Level(k) >= 5)!
    expect(isR8D2990(hit)).toBe(true)
    expect(isR8D2990('nope')).toBe(false)
  })

  it('r8d2990Line 含文字', () => {
    const key = Object.keys(R8D2990)[0]
    expect(r8d2990Line(key)).toContain(r8d2990Of(key)!.text)
  })
})
