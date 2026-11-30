import { describe, it, expect } from 'vitest'
import { R8D1982, r8d1982Of, r8d1982Line, r8d1982Level, isR8D1982, r8d1982Ids } from '../shared/social/npcR8d1982'

describe('NPC 周到怀', () => {
  it('每人都有周到怀记录', () => {
    for (const key of Object.keys(R8D1982)) {
      const v = r8d1982Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1982Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1982)[0]
    const v = r8d1982Of(key)!
    v.text = '污染'
    expect(r8d1982Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1982Of(bad)).toBeNull()
      expect(r8d1982Line(bad)).toBe('')
      expect(r8d1982Level(bad)).toBe(0)
      expect(isR8D1982(bad)).toBe(false)
    }
  })

  it('r8d1982Ids 与表键一致', () => {
    expect(r8d1982Ids()).toEqual(Object.keys(R8D1982))
  })

  it('r8d1982Level / isR8D1982 一致', () => {
    for (const key of Object.keys(R8D1982)) expect(r8d1982Level(key)).toBe(r8d1982Of(key)!.level)
    const hit = Object.keys(R8D1982).find((k) => r8d1982Level(k) >= 2)!
    expect(isR8D1982(hit)).toBe(true)
    expect(isR8D1982('nope')).toBe(false)
  })

  it('r8d1982Line 含文字', () => {
    const key = Object.keys(R8D1982)[0]
    expect(r8d1982Line(key)).toContain(r8d1982Of(key)!.text)
  })
})
