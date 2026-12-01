import { describe, it, expect } from 'vitest'
import { R8D2470, r8d2470Of, r8d2470Line, r8d2470Level, isR8D2470, r8d2470Ids } from '../shared/social/npcR8d2470'

describe('NPC 无畏魄', () => {
  it('每人都有无畏魄记录', () => {
    for (const key of Object.keys(R8D2470)) {
      const v = r8d2470Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2470Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2470)[0]
    const v = r8d2470Of(key)!
    v.text = '污染'
    expect(r8d2470Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2470Of(bad)).toBeNull()
      expect(r8d2470Line(bad)).toBe('')
      expect(r8d2470Level(bad)).toBe(0)
      expect(isR8D2470(bad)).toBe(false)
    }
  })

  it('r8d2470Ids 与表键一致', () => {
    expect(r8d2470Ids()).toEqual(Object.keys(R8D2470))
  })

  it('r8d2470Level / isR8D2470 一致', () => {
    for (const key of Object.keys(R8D2470)) expect(r8d2470Level(key)).toBe(r8d2470Of(key)!.level)
    const hit = Object.keys(R8D2470).find((k) => r8d2470Level(k) >= 5)!
    expect(isR8D2470(hit)).toBe(true)
    expect(isR8D2470('nope')).toBe(false)
  })

  it('r8d2470Line 含文字', () => {
    const key = Object.keys(R8D2470)[0]
    expect(r8d2470Line(key)).toContain(r8d2470Of(key)!.text)
  })
})
