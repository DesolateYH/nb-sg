import { describe, it, expect } from 'vitest'
import { R8D0646, r8d0646Of, r8d0646Line, r8d0646Level, isR8D0646, r8d0646Ids } from '../shared/social/npcR8d0646'

describe('NPC 机警韵', () => {
  it('每人都有机警韵记录', () => {
    for (const key of Object.keys(R8D0646)) {
      const v = r8d0646Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0646Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0646)[0]
    const v = r8d0646Of(key)!
    v.text = '污染'
    expect(r8d0646Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0646Of(bad)).toBeNull()
      expect(r8d0646Line(bad)).toBe('')
      expect(r8d0646Level(bad)).toBe(0)
      expect(isR8D0646(bad)).toBe(false)
    }
  })

  it('r8d0646Ids 与表键一致', () => {
    expect(r8d0646Ids()).toEqual(Object.keys(R8D0646))
  })

  it('r8d0646Level / isR8D0646 一致', () => {
    for (const key of Object.keys(R8D0646)) expect(r8d0646Level(key)).toBe(r8d0646Of(key)!.level)
    const hit = Object.keys(R8D0646).find((k) => r8d0646Level(k) >= 1)!
    expect(isR8D0646(hit)).toBe(true)
    expect(isR8D0646('nope')).toBe(false)
  })

  it('r8d0646Line 含文字', () => {
    const key = Object.keys(R8D0646)[0]
    expect(r8d0646Line(key)).toContain(r8d0646Of(key)!.text)
  })
})
