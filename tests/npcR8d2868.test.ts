import { describe, it, expect } from 'vitest'
import { R8D2868, r8d2868Of, r8d2868Line, r8d2868Level, isR8D2868, r8d2868Ids } from '../shared/social/npcR8d2868'

describe('NPC 勇猛肃', () => {
  it('每人都有勇猛肃记录', () => {
    for (const key of Object.keys(R8D2868)) {
      const v = r8d2868Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2868Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2868)[0]
    const v = r8d2868Of(key)!
    v.text = '污染'
    expect(r8d2868Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2868Of(bad)).toBeNull()
      expect(r8d2868Line(bad)).toBe('')
      expect(r8d2868Level(bad)).toBe(0)
      expect(isR8D2868(bad)).toBe(false)
    }
  })

  it('r8d2868Ids 与表键一致', () => {
    expect(r8d2868Ids()).toEqual(Object.keys(R8D2868))
  })

  it('r8d2868Level / isR8D2868 一致', () => {
    for (const key of Object.keys(R8D2868)) expect(r8d2868Level(key)).toBe(r8d2868Of(key)!.level)
    const hit = Object.keys(R8D2868).find((k) => r8d2868Level(k) >= 3)!
    expect(isR8D2868(hit)).toBe(true)
    expect(isR8D2868('nope')).toBe(false)
  })

  it('r8d2868Line 含文字', () => {
    const key = Object.keys(R8D2868)[0]
    expect(r8d2868Line(key)).toContain(r8d2868Of(key)!.text)
  })
})
