import { describe, it, expect } from 'vitest'
import { R8D0868, r8d0868Of, r8d0868Line, r8d0868Level, isR8D0868, r8d0868Ids } from '../shared/social/npcR8d0868'

describe('NPC 勇猛胆', () => {
  it('每人都有勇猛胆记录', () => {
    for (const key of Object.keys(R8D0868)) {
      const v = r8d0868Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0868Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0868)[0]
    const v = r8d0868Of(key)!
    v.text = '污染'
    expect(r8d0868Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0868Of(bad)).toBeNull()
      expect(r8d0868Line(bad)).toBe('')
      expect(r8d0868Level(bad)).toBe(0)
      expect(isR8D0868(bad)).toBe(false)
    }
  })

  it('r8d0868Ids 与表键一致', () => {
    expect(r8d0868Ids()).toEqual(Object.keys(R8D0868))
  })

  it('r8d0868Level / isR8D0868 一致', () => {
    for (const key of Object.keys(R8D0868)) expect(r8d0868Level(key)).toBe(r8d0868Of(key)!.level)
    const hit = Object.keys(R8D0868).find((k) => r8d0868Level(k) >= 3)!
    expect(isR8D0868(hit)).toBe(true)
    expect(isR8D0868('nope')).toBe(false)
  })

  it('r8d0868Line 含文字', () => {
    const key = Object.keys(R8D0868)[0]
    expect(r8d0868Line(key)).toContain(r8d0868Of(key)!.text)
  })
})
