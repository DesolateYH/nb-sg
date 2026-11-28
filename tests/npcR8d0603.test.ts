import { describe, it, expect } from 'vitest'
import { R8D0603, r8d0603Of, r8d0603Line, r8d0603Level, isR8D0603, r8d0603Ids } from '../shared/social/npcR8d0603'

describe('NPC 机敏韵', () => {
  it('每人都有机敏韵记录', () => {
    for (const key of Object.keys(R8D0603)) {
      const v = r8d0603Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0603Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0603)[0]
    const v = r8d0603Of(key)!
    v.text = '污染'
    expect(r8d0603Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0603Of(bad)).toBeNull()
      expect(r8d0603Line(bad)).toBe('')
      expect(r8d0603Level(bad)).toBe(0)
      expect(isR8D0603(bad)).toBe(false)
    }
  })

  it('r8d0603Ids 与表键一致', () => {
    expect(r8d0603Ids()).toEqual(Object.keys(R8D0603))
  })

  it('r8d0603Level / isR8D0603 一致', () => {
    for (const key of Object.keys(R8D0603)) expect(r8d0603Level(key)).toBe(r8d0603Of(key)!.level)
    const hit = Object.keys(R8D0603).find((k) => r8d0603Level(k) >= 3)!
    expect(isR8D0603(hit)).toBe(true)
    expect(isR8D0603('nope')).toBe(false)
  })

  it('r8d0603Line 含文字', () => {
    const key = Object.keys(R8D0603)[0]
    expect(r8d0603Line(key)).toContain(r8d0603Of(key)!.text)
  })
})
