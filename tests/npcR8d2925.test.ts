import { describe, it, expect } from 'vitest'
import { R8D2925, r8d2925Of, r8d2925Line, r8d2925Level, isR8D2925, r8d2925Ids } from '../shared/social/npcR8d2925'

describe('NPC 耐心穆', () => {
  it('每人都有耐心穆记录', () => {
    for (const key of Object.keys(R8D2925)) {
      const v = r8d2925Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2925Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2925)[0]
    const v = r8d2925Of(key)!
    v.text = '污染'
    expect(r8d2925Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2925Of(bad)).toBeNull()
      expect(r8d2925Line(bad)).toBe('')
      expect(r8d2925Level(bad)).toBe(0)
      expect(isR8D2925(bad)).toBe(false)
    }
  })

  it('r8d2925Ids 与表键一致', () => {
    expect(r8d2925Ids()).toEqual(Object.keys(R8D2925))
  })

  it('r8d2925Level / isR8D2925 一致', () => {
    for (const key of Object.keys(R8D2925)) expect(r8d2925Level(key)).toBe(r8d2925Of(key)!.level)
    const hit = Object.keys(R8D2925).find((k) => r8d2925Level(k) >= 5)!
    expect(isR8D2925(hit)).toBe(true)
    expect(isR8D2925('nope')).toBe(false)
  })

  it('r8d2925Line 含文字', () => {
    const key = Object.keys(R8D2925)[0]
    expect(r8d2925Line(key)).toContain(r8d2925Of(key)!.text)
  })
})
