import { describe, it, expect } from 'vitest'
import { R8D2603, r8d2603Of, r8d2603Line, r8d2603Level, isR8D2603, r8d2603Ids } from '../shared/social/npcR8d2603'

describe('NPC 机敏韧', () => {
  it('每人都有机敏韧记录', () => {
    for (const key of Object.keys(R8D2603)) {
      const v = r8d2603Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2603Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2603)[0]
    const v = r8d2603Of(key)!
    v.text = '污染'
    expect(r8d2603Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2603Of(bad)).toBeNull()
      expect(r8d2603Line(bad)).toBe('')
      expect(r8d2603Level(bad)).toBe(0)
      expect(isR8D2603(bad)).toBe(false)
    }
  })

  it('r8d2603Ids 与表键一致', () => {
    expect(r8d2603Ids()).toEqual(Object.keys(R8D2603))
  })

  it('r8d2603Level / isR8D2603 一致', () => {
    for (const key of Object.keys(R8D2603)) expect(r8d2603Level(key)).toBe(r8d2603Of(key)!.level)
    const hit = Object.keys(R8D2603).find((k) => r8d2603Level(k) >= 3)!
    expect(isR8D2603(hit)).toBe(true)
    expect(isR8D2603('nope')).toBe(false)
  })

  it('r8d2603Line 含文字', () => {
    const key = Object.keys(R8D2603)[0]
    expect(r8d2603Line(key)).toContain(r8d2603Of(key)!.text)
  })
})
