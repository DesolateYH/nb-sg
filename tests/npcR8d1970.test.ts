import { describe, it, expect } from 'vitest'
import { R8D1970, r8d1970Of, r8d1970Line, r8d1970Level, isR8D1970, r8d1970Ids } from '../shared/social/npcR8d1970'

describe('NPC 无畏怀', () => {
  it('每人都有无畏怀记录', () => {
    for (const key of Object.keys(R8D1970)) {
      const v = r8d1970Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1970Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1970)[0]
    const v = r8d1970Of(key)!
    v.text = '污染'
    expect(r8d1970Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1970Of(bad)).toBeNull()
      expect(r8d1970Line(bad)).toBe('')
      expect(r8d1970Level(bad)).toBe(0)
      expect(isR8D1970(bad)).toBe(false)
    }
  })

  it('r8d1970Ids 与表键一致', () => {
    expect(r8d1970Ids()).toEqual(Object.keys(R8D1970))
  })

  it('r8d1970Level / isR8D1970 一致', () => {
    for (const key of Object.keys(R8D1970)) expect(r8d1970Level(key)).toBe(r8d1970Of(key)!.level)
    const hit = Object.keys(R8D1970).find((k) => r8d1970Level(k) >= 5)!
    expect(isR8D1970(hit)).toBe(true)
    expect(isR8D1970('nope')).toBe(false)
  })

  it('r8d1970Line 含文字', () => {
    const key = Object.keys(R8D1970)[0]
    expect(r8d1970Line(key)).toContain(r8d1970Of(key)!.text)
  })
})
