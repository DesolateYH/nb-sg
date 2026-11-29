import { describe, it, expect } from 'vitest'
import { R8D0972, r8d0972Of, r8d0972Line, r8d0972Level, isR8D0972, r8d0972Ids } from '../shared/social/npcR8d0972'

describe('NPC 豪爽锋', () => {
  it('每人都有豪爽锋记录', () => {
    for (const key of Object.keys(R8D0972)) {
      const v = r8d0972Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0972Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0972)[0]
    const v = r8d0972Of(key)!
    v.text = '污染'
    expect(r8d0972Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0972Of(bad)).toBeNull()
      expect(r8d0972Line(bad)).toBe('')
      expect(r8d0972Level(bad)).toBe(0)
      expect(isR8D0972(bad)).toBe(false)
    }
  })

  it('r8d0972Ids 与表键一致', () => {
    expect(r8d0972Ids()).toEqual(Object.keys(R8D0972))
  })

  it('r8d0972Level / isR8D0972 一致', () => {
    for (const key of Object.keys(R8D0972)) expect(r8d0972Level(key)).toBe(r8d0972Of(key)!.level)
    const hit = Object.keys(R8D0972).find((k) => r8d0972Level(k) >= 2)!
    expect(isR8D0972(hit)).toBe(true)
    expect(isR8D0972('nope')).toBe(false)
  })

  it('r8d0972Line 含文字', () => {
    const key = Object.keys(R8D0972)[0]
    expect(r8d0972Line(key)).toContain(r8d0972Of(key)!.text)
  })
})
