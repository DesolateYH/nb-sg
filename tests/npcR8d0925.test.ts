import { describe, it, expect } from 'vitest'
import { R8D0925, r8d0925Of, r8d0925Line, r8d0925Level, isR8D0925, r8d0925Ids } from '../shared/social/npcR8d0925'

describe('NPC 耐心锋', () => {
  it('每人都有耐心锋记录', () => {
    for (const key of Object.keys(R8D0925)) {
      const v = r8d0925Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0925Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0925)[0]
    const v = r8d0925Of(key)!
    v.text = '污染'
    expect(r8d0925Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0925Of(bad)).toBeNull()
      expect(r8d0925Line(bad)).toBe('')
      expect(r8d0925Level(bad)).toBe(0)
      expect(isR8D0925(bad)).toBe(false)
    }
  })

  it('r8d0925Ids 与表键一致', () => {
    expect(r8d0925Ids()).toEqual(Object.keys(R8D0925))
  })

  it('r8d0925Level / isR8D0925 一致', () => {
    for (const key of Object.keys(R8D0925)) expect(r8d0925Level(key)).toBe(r8d0925Of(key)!.level)
    const hit = Object.keys(R8D0925).find((k) => r8d0925Level(k) >= 5)!
    expect(isR8D0925(hit)).toBe(true)
    expect(isR8D0925('nope')).toBe(false)
  })

  it('r8d0925Line 含文字', () => {
    const key = Object.keys(R8D0925)[0]
    expect(r8d0925Line(key)).toContain(r8d0925Of(key)!.text)
  })
})
