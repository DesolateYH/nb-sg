import { describe, it, expect } from 'vitest'
import { R8D2747, r8d2747Of, r8d2747Line, r8d2747Level, isR8D2747, r8d2747Ids } from '../shared/social/npcR8d2747'

describe('NPC 精明朗', () => {
  it('每人都有精明朗记录', () => {
    for (const key of Object.keys(R8D2747)) {
      const v = r8d2747Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2747Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2747)[0]
    const v = r8d2747Of(key)!
    v.text = '污染'
    expect(r8d2747Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2747Of(bad)).toBeNull()
      expect(r8d2747Line(bad)).toBe('')
      expect(r8d2747Level(bad)).toBe(0)
      expect(isR8D2747(bad)).toBe(false)
    }
  })

  it('r8d2747Ids 与表键一致', () => {
    expect(r8d2747Ids()).toEqual(Object.keys(R8D2747))
  })

  it('r8d2747Level / isR8D2747 一致', () => {
    for (const key of Object.keys(R8D2747)) expect(r8d2747Level(key)).toBe(r8d2747Of(key)!.level)
    const hit = Object.keys(R8D2747).find((k) => r8d2747Level(k) >= 2)!
    expect(isR8D2747(hit)).toBe(true)
    expect(isR8D2747('nope')).toBe(false)
  })

  it('r8d2747Line 含文字', () => {
    const key = Object.keys(R8D2747)[0]
    expect(r8d2747Line(key)).toContain(r8d2747Of(key)!.text)
  })
})
