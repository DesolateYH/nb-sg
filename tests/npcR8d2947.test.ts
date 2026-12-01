import { describe, it, expect } from 'vitest'
import { R8D2947, r8d2947Of, r8d2947Line, r8d2947Level, isR8D2947, r8d2947Ids } from '../shared/social/npcR8d2947'

describe('NPC 精明穆', () => {
  it('每人都有精明穆记录', () => {
    for (const key of Object.keys(R8D2947)) {
      const v = r8d2947Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2947Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2947)[0]
    const v = r8d2947Of(key)!
    v.text = '污染'
    expect(r8d2947Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2947Of(bad)).toBeNull()
      expect(r8d2947Line(bad)).toBe('')
      expect(r8d2947Level(bad)).toBe(0)
      expect(isR8D2947(bad)).toBe(false)
    }
  })

  it('r8d2947Ids 与表键一致', () => {
    expect(r8d2947Ids()).toEqual(Object.keys(R8D2947))
  })

  it('r8d2947Level / isR8D2947 一致', () => {
    for (const key of Object.keys(R8D2947)) expect(r8d2947Level(key)).toBe(r8d2947Of(key)!.level)
    const hit = Object.keys(R8D2947).find((k) => r8d2947Level(k) >= 2)!
    expect(isR8D2947(hit)).toBe(true)
    expect(isR8D2947('nope')).toBe(false)
  })

  it('r8d2947Line 含文字', () => {
    const key = Object.keys(R8D2947)[0]
    expect(r8d2947Line(key)).toContain(r8d2947Of(key)!.text)
  })
})
