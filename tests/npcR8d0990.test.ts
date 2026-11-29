import { describe, it, expect } from 'vitest'
import { R8D0990, r8d0990Of, r8d0990Line, r8d0990Level, isR8D0990, r8d0990Ids } from '../shared/social/npcR8d0990'

describe('NPC 守时锋', () => {
  it('每人都有守时锋记录', () => {
    for (const key of Object.keys(R8D0990)) {
      const v = r8d0990Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0990Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0990)[0]
    const v = r8d0990Of(key)!
    v.text = '污染'
    expect(r8d0990Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0990Of(bad)).toBeNull()
      expect(r8d0990Line(bad)).toBe('')
      expect(r8d0990Level(bad)).toBe(0)
      expect(isR8D0990(bad)).toBe(false)
    }
  })

  it('r8d0990Ids 与表键一致', () => {
    expect(r8d0990Ids()).toEqual(Object.keys(R8D0990))
  })

  it('r8d0990Level / isR8D0990 一致', () => {
    for (const key of Object.keys(R8D0990)) expect(r8d0990Level(key)).toBe(r8d0990Of(key)!.level)
    const hit = Object.keys(R8D0990).find((k) => r8d0990Level(k) >= 5)!
    expect(isR8D0990(hit)).toBe(true)
    expect(isR8D0990('nope')).toBe(false)
  })

  it('r8d0990Line 含文字', () => {
    const key = Object.keys(R8D0990)[0]
    expect(r8d0990Line(key)).toContain(r8d0990Of(key)!.text)
  })
})
