import { describe, it, expect } from 'vitest'
import { R8D0560, r8d0560Of, r8d0560Line, r8d0560Level, isR8D0560, r8d0560Ids } from '../shared/social/npcR8d0560'

describe('NPC 朴实神', () => {
  it('每人都有朴实神记录', () => {
    for (const key of Object.keys(R8D0560)) {
      const v = r8d0560Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0560Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0560)[0]
    const v = r8d0560Of(key)!
    v.text = '污染'
    expect(r8d0560Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0560Of(bad)).toBeNull()
      expect(r8d0560Line(bad)).toBe('')
      expect(r8d0560Level(bad)).toBe(0)
      expect(isR8D0560(bad)).toBe(false)
    }
  })

  it('r8d0560Ids 与表键一致', () => {
    expect(r8d0560Ids()).toEqual(Object.keys(R8D0560))
  })

  it('r8d0560Level / isR8D0560 一致', () => {
    for (const key of Object.keys(R8D0560)) expect(r8d0560Level(key)).toBe(r8d0560Of(key)!.level)
    const hit = Object.keys(R8D0560).find((k) => r8d0560Level(k) >= 5)!
    expect(isR8D0560(hit)).toBe(true)
    expect(isR8D0560('nope')).toBe(false)
  })

  it('r8d0560Line 含文字', () => {
    const key = Object.keys(R8D0560)[0]
    expect(r8d0560Line(key)).toContain(r8d0560Of(key)!.text)
  })
})
