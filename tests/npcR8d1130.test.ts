import { describe, it, expect } from 'vitest'
import { R8D1130, r8d1130Of, r8d1130Line, r8d1130Level, isR8D1130, r8d1130Ids } from '../shared/social/npcR8d1130'

describe('NPC 诚恳情', () => {
  it('每人都有诚恳情记录', () => {
    for (const key of Object.keys(R8D1130)) {
      const v = r8d1130Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1130Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1130)[0]
    const v = r8d1130Of(key)!
    v.text = '污染'
    expect(r8d1130Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1130Of(bad)).toBeNull()
      expect(r8d1130Line(bad)).toBe('')
      expect(r8d1130Level(bad)).toBe(0)
      expect(isR8D1130(bad)).toBe(false)
    }
  })

  it('r8d1130Ids 与表键一致', () => {
    expect(r8d1130Ids()).toEqual(Object.keys(R8D1130))
  })

  it('r8d1130Level / isR8D1130 一致', () => {
    for (const key of Object.keys(R8D1130)) expect(r8d1130Level(key)).toBe(r8d1130Of(key)!.level)
    const hit = Object.keys(R8D1130).find((k) => r8d1130Level(k) >= 5)!
    expect(isR8D1130(hit)).toBe(true)
    expect(isR8D1130('nope')).toBe(false)
  })

  it('r8d1130Line 含文字', () => {
    const key = Object.keys(R8D1130)[0]
    expect(r8d1130Line(key)).toContain(r8d1130Of(key)!.text)
  })
})
