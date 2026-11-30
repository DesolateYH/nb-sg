import { describe, it, expect } from 'vitest'
import { R8D1625, r8d1625Of, r8d1625Line, r8d1625Level, isR8D1625, r8d1625Ids } from '../shared/social/npcR8d1625'

describe('NPC 耐心识', () => {
  it('每人都有耐心识记录', () => {
    for (const key of Object.keys(R8D1625)) {
      const v = r8d1625Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1625Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1625)[0]
    const v = r8d1625Of(key)!
    v.text = '污染'
    expect(r8d1625Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1625Of(bad)).toBeNull()
      expect(r8d1625Line(bad)).toBe('')
      expect(r8d1625Level(bad)).toBe(0)
      expect(isR8D1625(bad)).toBe(false)
    }
  })

  it('r8d1625Ids 与表键一致', () => {
    expect(r8d1625Ids()).toEqual(Object.keys(R8D1625))
  })

  it('r8d1625Level / isR8D1625 一致', () => {
    for (const key of Object.keys(R8D1625)) expect(r8d1625Level(key)).toBe(r8d1625Of(key)!.level)
    const hit = Object.keys(R8D1625).find((k) => r8d1625Level(k) >= 5)!
    expect(isR8D1625(hit)).toBe(true)
    expect(isR8D1625('nope')).toBe(false)
  })

  it('r8d1625Line 含文字', () => {
    const key = Object.keys(R8D1625)[0]
    expect(r8d1625Line(key)).toContain(r8d1625Of(key)!.text)
  })
})
