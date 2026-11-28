import { describe, it, expect } from 'vitest'
import { R8D0013, r8d0013Of, r8d0013Line, r8d0013Level, isR8D0013, r8d0013Ids } from '../shared/social/npcR8d0013'

describe('NPC 果断度', () => {
  it('每人都有果断度记录', () => {
    for (const key of Object.keys(R8D0013)) {
      const v = r8d0013Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0013Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0013)[0]
    const v = r8d0013Of(key)!
    v.text = '污染'
    expect(r8d0013Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0013Of(bad)).toBeNull()
      expect(r8d0013Line(bad)).toBe('')
      expect(r8d0013Level(bad)).toBe(0)
      expect(isR8D0013(bad)).toBe(false)
    }
  })

  it('r8d0013Ids 与表键一致', () => {
    expect(r8d0013Ids()).toEqual(Object.keys(R8D0013))
  })

  it('r8d0013Level / isR8D0013 一致', () => {
    for (const key of Object.keys(R8D0013)) expect(r8d0013Level(key)).toBe(r8d0013Of(key)!.level)
    const hit = Object.keys(R8D0013).find((k) => r8d0013Level(k) >= 3)!
    expect(isR8D0013(hit)).toBe(true)
    expect(isR8D0013('nope')).toBe(false)
  })

  it('r8d0013Line 含文字', () => {
    const key = Object.keys(R8D0013)[0]
    expect(r8d0013Line(key)).toContain(r8d0013Of(key)!.text)
  })
})
