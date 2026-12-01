import { describe, it, expect } from 'vitest'
import { R8D2472, r8d2472Of, r8d2472Line, r8d2472Level, isR8D2472, r8d2472Ids } from '../shared/social/npcR8d2472'

describe('NPC 豪爽魄', () => {
  it('每人都有豪爽魄记录', () => {
    for (const key of Object.keys(R8D2472)) {
      const v = r8d2472Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2472Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2472)[0]
    const v = r8d2472Of(key)!
    v.text = '污染'
    expect(r8d2472Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2472Of(bad)).toBeNull()
      expect(r8d2472Line(bad)).toBe('')
      expect(r8d2472Level(bad)).toBe(0)
      expect(isR8D2472(bad)).toBe(false)
    }
  })

  it('r8d2472Ids 与表键一致', () => {
    expect(r8d2472Ids()).toEqual(Object.keys(R8D2472))
  })

  it('r8d2472Level / isR8D2472 一致', () => {
    for (const key of Object.keys(R8D2472)) expect(r8d2472Level(key)).toBe(r8d2472Of(key)!.level)
    const hit = Object.keys(R8D2472).find((k) => r8d2472Level(k) >= 2)!
    expect(isR8D2472(hit)).toBe(true)
    expect(isR8D2472('nope')).toBe(false)
  })

  it('r8d2472Line 含文字', () => {
    const key = Object.keys(R8D2472)[0]
    expect(r8d2472Line(key)).toContain(r8d2472Of(key)!.text)
  })
})
