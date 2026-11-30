import { describe, it, expect } from 'vitest'
import { R8D1566, r8d1566Of, r8d1566Line, r8d1566Level, isR8D1566, r8d1566Ids } from '../shared/social/npcR8d1566'

describe('NPC 自强见', () => {
  it('每人都有自强见记录', () => {
    for (const key of Object.keys(R8D1566)) {
      const v = r8d1566Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1566Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1566)[0]
    const v = r8d1566Of(key)!
    v.text = '污染'
    expect(r8d1566Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1566Of(bad)).toBeNull()
      expect(r8d1566Line(bad)).toBe('')
      expect(r8d1566Level(bad)).toBe(0)
      expect(isR8D1566(bad)).toBe(false)
    }
  })

  it('r8d1566Ids 与表键一致', () => {
    expect(r8d1566Ids()).toEqual(Object.keys(R8D1566))
  })

  it('r8d1566Level / isR8D1566 一致', () => {
    for (const key of Object.keys(R8D1566)) expect(r8d1566Level(key)).toBe(r8d1566Of(key)!.level)
    const hit = Object.keys(R8D1566).find((k) => r8d1566Level(k) >= 1)!
    expect(isR8D1566(hit)).toBe(true)
    expect(isR8D1566('nope')).toBe(false)
  })

  it('r8d1566Line 含文字', () => {
    const key = Object.keys(R8D1566)[0]
    expect(r8d1566Line(key)).toContain(r8d1566Of(key)!.text)
  })
})
