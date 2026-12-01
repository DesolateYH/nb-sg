import { describe, it, expect } from 'vitest'
import { R8D2572, r8d2572Of, r8d2572Line, r8d2572Level, isR8D2572, r8d2572Ids } from '../shared/social/npcR8d2572'

describe('NPC 豪爽锐', () => {
  it('每人都有豪爽锐记录', () => {
    for (const key of Object.keys(R8D2572)) {
      const v = r8d2572Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2572Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2572)[0]
    const v = r8d2572Of(key)!
    v.text = '污染'
    expect(r8d2572Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2572Of(bad)).toBeNull()
      expect(r8d2572Line(bad)).toBe('')
      expect(r8d2572Level(bad)).toBe(0)
      expect(isR8D2572(bad)).toBe(false)
    }
  })

  it('r8d2572Ids 与表键一致', () => {
    expect(r8d2572Ids()).toEqual(Object.keys(R8D2572))
  })

  it('r8d2572Level / isR8D2572 一致', () => {
    for (const key of Object.keys(R8D2572)) expect(r8d2572Level(key)).toBe(r8d2572Of(key)!.level)
    const hit = Object.keys(R8D2572).find((k) => r8d2572Level(k) >= 2)!
    expect(isR8D2572(hit)).toBe(true)
    expect(isR8D2572('nope')).toBe(false)
  })

  it('r8d2572Line 含文字', () => {
    const key = Object.keys(R8D2572)[0]
    expect(r8d2572Line(key)).toContain(r8d2572Of(key)!.text)
  })
})
