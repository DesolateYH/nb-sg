import { describe, it, expect } from 'vitest'
import { R8D1472, r8d1472Of, r8d1472Line, r8d1472Level, isR8D1472, r8d1472Ids } from '../shared/social/npcR8d1472'

describe('NPC 豪爽思', () => {
  it('每人都有豪爽思记录', () => {
    for (const key of Object.keys(R8D1472)) {
      const v = r8d1472Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1472Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1472)[0]
    const v = r8d1472Of(key)!
    v.text = '污染'
    expect(r8d1472Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1472Of(bad)).toBeNull()
      expect(r8d1472Line(bad)).toBe('')
      expect(r8d1472Level(bad)).toBe(0)
      expect(isR8D1472(bad)).toBe(false)
    }
  })

  it('r8d1472Ids 与表键一致', () => {
    expect(r8d1472Ids()).toEqual(Object.keys(R8D1472))
  })

  it('r8d1472Level / isR8D1472 一致', () => {
    for (const key of Object.keys(R8D1472)) expect(r8d1472Level(key)).toBe(r8d1472Of(key)!.level)
    const hit = Object.keys(R8D1472).find((k) => r8d1472Level(k) >= 2)!
    expect(isR8D1472(hit)).toBe(true)
    expect(isR8D1472('nope')).toBe(false)
  })

  it('r8d1472Line 含文字', () => {
    const key = Object.keys(R8D1472)[0]
    expect(r8d1472Line(key)).toContain(r8d1472Of(key)!.text)
  })
})
