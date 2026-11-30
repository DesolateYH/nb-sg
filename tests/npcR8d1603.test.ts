import { describe, it, expect } from 'vitest'
import { R8D1603, r8d1603Of, r8d1603Line, r8d1603Level, isR8D1603, r8d1603Ids } from '../shared/social/npcR8d1603'

describe('NPC 机敏识', () => {
  it('每人都有机敏识记录', () => {
    for (const key of Object.keys(R8D1603)) {
      const v = r8d1603Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1603Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1603)[0]
    const v = r8d1603Of(key)!
    v.text = '污染'
    expect(r8d1603Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1603Of(bad)).toBeNull()
      expect(r8d1603Line(bad)).toBe('')
      expect(r8d1603Level(bad)).toBe(0)
      expect(isR8D1603(bad)).toBe(false)
    }
  })

  it('r8d1603Ids 与表键一致', () => {
    expect(r8d1603Ids()).toEqual(Object.keys(R8D1603))
  })

  it('r8d1603Level / isR8D1603 一致', () => {
    for (const key of Object.keys(R8D1603)) expect(r8d1603Level(key)).toBe(r8d1603Of(key)!.level)
    const hit = Object.keys(R8D1603).find((k) => r8d1603Level(k) >= 3)!
    expect(isR8D1603(hit)).toBe(true)
    expect(isR8D1603('nope')).toBe(false)
  })

  it('r8d1603Line 含文字', () => {
    const key = Object.keys(R8D1603)[0]
    expect(r8d1603Line(key)).toContain(r8d1603Of(key)!.text)
  })
})
