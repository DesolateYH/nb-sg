import { describe, it, expect } from 'vitest'
import { R8D2013, r8d2013Of, r8d2013Line, r8d2013Level, isR8D2013, r8d2013Ids } from '../shared/social/npcR8d2013'

describe('NPC 果断风', () => {
  it('每人都有果断风记录', () => {
    for (const key of Object.keys(R8D2013)) {
      const v = r8d2013Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2013Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2013)[0]
    const v = r8d2013Of(key)!
    v.text = '污染'
    expect(r8d2013Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2013Of(bad)).toBeNull()
      expect(r8d2013Line(bad)).toBe('')
      expect(r8d2013Level(bad)).toBe(0)
      expect(isR8D2013(bad)).toBe(false)
    }
  })

  it('r8d2013Ids 与表键一致', () => {
    expect(r8d2013Ids()).toEqual(Object.keys(R8D2013))
  })

  it('r8d2013Level / isR8D2013 一致', () => {
    for (const key of Object.keys(R8D2013)) expect(r8d2013Level(key)).toBe(r8d2013Of(key)!.level)
    const hit = Object.keys(R8D2013).find((k) => r8d2013Level(k) >= 3)!
    expect(isR8D2013(hit)).toBe(true)
    expect(isR8D2013('nope')).toBe(false)
  })

  it('r8d2013Line 含文字', () => {
    const key = Object.keys(R8D2013)[0]
    expect(r8d2013Line(key)).toContain(r8d2013Of(key)!.text)
  })
})
