import { describe, it, expect } from 'vitest'
import { R8D2027, r8d2027Of, r8d2027Line, r8d2027Level, isR8D2027, r8d2027Ids } from '../shared/social/npcR8d2027'

describe('NPC 稳重风', () => {
  it('每人都有稳重风记录', () => {
    for (const key of Object.keys(R8D2027)) {
      const v = r8d2027Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2027Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2027)[0]
    const v = r8d2027Of(key)!
    v.text = '污染'
    expect(r8d2027Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2027Of(bad)).toBeNull()
      expect(r8d2027Line(bad)).toBe('')
      expect(r8d2027Level(bad)).toBe(0)
      expect(isR8D2027(bad)).toBe(false)
    }
  })

  it('r8d2027Ids 与表键一致', () => {
    expect(r8d2027Ids()).toEqual(Object.keys(R8D2027))
  })

  it('r8d2027Level / isR8D2027 一致', () => {
    for (const key of Object.keys(R8D2027)) expect(r8d2027Level(key)).toBe(r8d2027Of(key)!.level)
    const hit = Object.keys(R8D2027).find((k) => r8d2027Level(k) >= 2)!
    expect(isR8D2027(hit)).toBe(true)
    expect(isR8D2027('nope')).toBe(false)
  })

  it('r8d2027Line 含文字', () => {
    const key = Object.keys(R8D2027)[0]
    expect(r8d2027Line(key)).toContain(r8d2027Of(key)!.text)
  })
})
