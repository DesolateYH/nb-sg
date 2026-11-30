import { describe, it, expect } from 'vitest'
import { R8D2130, r8d2130Of, r8d2130Line, r8d2130Level, isR8D2130, r8d2130Ids } from '../shared/social/npcR8d2130'

describe('NPC 诚恳姿', () => {
  it('每人都有诚恳姿记录', () => {
    for (const key of Object.keys(R8D2130)) {
      const v = r8d2130Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2130Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2130)[0]
    const v = r8d2130Of(key)!
    v.text = '污染'
    expect(r8d2130Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2130Of(bad)).toBeNull()
      expect(r8d2130Line(bad)).toBe('')
      expect(r8d2130Level(bad)).toBe(0)
      expect(isR8D2130(bad)).toBe(false)
    }
  })

  it('r8d2130Ids 与表键一致', () => {
    expect(r8d2130Ids()).toEqual(Object.keys(R8D2130))
  })

  it('r8d2130Level / isR8D2130 一致', () => {
    for (const key of Object.keys(R8D2130)) expect(r8d2130Level(key)).toBe(r8d2130Of(key)!.level)
    const hit = Object.keys(R8D2130).find((k) => r8d2130Level(k) >= 5)!
    expect(isR8D2130(hit)).toBe(true)
    expect(isR8D2130('nope')).toBe(false)
  })

  it('r8d2130Line 含文字', () => {
    const key = Object.keys(R8D2130)[0]
    expect(r8d2130Line(key)).toContain(r8d2130Of(key)!.text)
  })
})
