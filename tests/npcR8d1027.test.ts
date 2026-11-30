import { describe, it, expect } from 'vitest'
import { R8D1027, r8d1027Of, r8d1027Line, r8d1027Level, isR8D1027, r8d1027Ids } from '../shared/social/npcR8d1027'

describe('NPC 稳重志', () => {
  it('每人都有稳重志记录', () => {
    for (const key of Object.keys(R8D1027)) {
      const v = r8d1027Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1027Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1027)[0]
    const v = r8d1027Of(key)!
    v.text = '污染'
    expect(r8d1027Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1027Of(bad)).toBeNull()
      expect(r8d1027Line(bad)).toBe('')
      expect(r8d1027Level(bad)).toBe(0)
      expect(isR8D1027(bad)).toBe(false)
    }
  })

  it('r8d1027Ids 与表键一致', () => {
    expect(r8d1027Ids()).toEqual(Object.keys(R8D1027))
  })

  it('r8d1027Level / isR8D1027 一致', () => {
    for (const key of Object.keys(R8D1027)) expect(r8d1027Level(key)).toBe(r8d1027Of(key)!.level)
    const hit = Object.keys(R8D1027).find((k) => r8d1027Level(k) >= 2)!
    expect(isR8D1027(hit)).toBe(true)
    expect(isR8D1027('nope')).toBe(false)
  })

  it('r8d1027Line 含文字', () => {
    const key = Object.keys(R8D1027)[0]
    expect(r8d1027Line(key)).toContain(r8d1027Of(key)!.text)
  })
})
