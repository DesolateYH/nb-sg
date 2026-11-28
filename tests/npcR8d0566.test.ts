import { describe, it, expect } from 'vitest'
import { R8D0566, r8d0566Of, r8d0566Line, r8d0566Level, isR8D0566, r8d0566Ids } from '../shared/social/npcR8d0566'

describe('NPC 自强神', () => {
  it('每人都有自强神记录', () => {
    for (const key of Object.keys(R8D0566)) {
      const v = r8d0566Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0566Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0566)[0]
    const v = r8d0566Of(key)!
    v.text = '污染'
    expect(r8d0566Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0566Of(bad)).toBeNull()
      expect(r8d0566Line(bad)).toBe('')
      expect(r8d0566Level(bad)).toBe(0)
      expect(isR8D0566(bad)).toBe(false)
    }
  })

  it('r8d0566Ids 与表键一致', () => {
    expect(r8d0566Ids()).toEqual(Object.keys(R8D0566))
  })

  it('r8d0566Level / isR8D0566 一致', () => {
    for (const key of Object.keys(R8D0566)) expect(r8d0566Level(key)).toBe(r8d0566Of(key)!.level)
    const hit = Object.keys(R8D0566).find((k) => r8d0566Level(k) >= 1)!
    expect(isR8D0566(hit)).toBe(true)
    expect(isR8D0566('nope')).toBe(false)
  })

  it('r8d0566Line 含文字', () => {
    const key = Object.keys(R8D0566)[0]
    expect(r8d0566Line(key)).toContain(r8d0566Of(key)!.text)
  })
})
