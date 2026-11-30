import { describe, it, expect } from 'vitest'
import { R8D1013, r8d1013Of, r8d1013Line, r8d1013Level, isR8D1013, r8d1013Ids } from '../shared/social/npcR8d1013'

describe('NPC 果断志', () => {
  it('每人都有果断志记录', () => {
    for (const key of Object.keys(R8D1013)) {
      const v = r8d1013Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1013Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1013)[0]
    const v = r8d1013Of(key)!
    v.text = '污染'
    expect(r8d1013Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1013Of(bad)).toBeNull()
      expect(r8d1013Line(bad)).toBe('')
      expect(r8d1013Level(bad)).toBe(0)
      expect(isR8D1013(bad)).toBe(false)
    }
  })

  it('r8d1013Ids 与表键一致', () => {
    expect(r8d1013Ids()).toEqual(Object.keys(R8D1013))
  })

  it('r8d1013Level / isR8D1013 一致', () => {
    for (const key of Object.keys(R8D1013)) expect(r8d1013Level(key)).toBe(r8d1013Of(key)!.level)
    const hit = Object.keys(R8D1013).find((k) => r8d1013Level(k) >= 3)!
    expect(isR8D1013(hit)).toBe(true)
    expect(isR8D1013('nope')).toBe(false)
  })

  it('r8d1013Line 含文字', () => {
    const key = Object.keys(R8D1013)[0]
    expect(r8d1013Line(key)).toContain(r8d1013Of(key)!.text)
  })
})
