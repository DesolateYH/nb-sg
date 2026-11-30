import { describe, it, expect } from 'vitest'
import { R8D1470, r8d1470Of, r8d1470Line, r8d1470Level, isR8D1470, r8d1470Ids } from '../shared/social/npcR8d1470'

describe('NPC 无畏思', () => {
  it('每人都有无畏思记录', () => {
    for (const key of Object.keys(R8D1470)) {
      const v = r8d1470Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1470Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1470)[0]
    const v = r8d1470Of(key)!
    v.text = '污染'
    expect(r8d1470Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1470Of(bad)).toBeNull()
      expect(r8d1470Line(bad)).toBe('')
      expect(r8d1470Level(bad)).toBe(0)
      expect(isR8D1470(bad)).toBe(false)
    }
  })

  it('r8d1470Ids 与表键一致', () => {
    expect(r8d1470Ids()).toEqual(Object.keys(R8D1470))
  })

  it('r8d1470Level / isR8D1470 一致', () => {
    for (const key of Object.keys(R8D1470)) expect(r8d1470Level(key)).toBe(r8d1470Of(key)!.level)
    const hit = Object.keys(R8D1470).find((k) => r8d1470Level(k) >= 5)!
    expect(isR8D1470(hit)).toBe(true)
    expect(isR8D1470('nope')).toBe(false)
  })

  it('r8d1470Line 含文字', () => {
    const key = Object.keys(R8D1470)[0]
    expect(r8d1470Line(key)).toContain(r8d1470Of(key)!.text)
  })
})
