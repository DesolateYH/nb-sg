import { describe, it, expect } from 'vitest'
import { R8D1336, r8d1336Of, r8d1336Line, r8d1336Level, isR8D1336, r8d1336Ids } from '../shared/social/npcR8d1336'

describe('NPC 大度念', () => {
  it('每人都有大度念记录', () => {
    for (const key of Object.keys(R8D1336)) {
      const v = r8d1336Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1336Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1336)[0]
    const v = r8d1336Of(key)!
    v.text = '污染'
    expect(r8d1336Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1336Of(bad)).toBeNull()
      expect(r8d1336Line(bad)).toBe('')
      expect(r8d1336Level(bad)).toBe(0)
      expect(isR8D1336(bad)).toBe(false)
    }
  })

  it('r8d1336Ids 与表键一致', () => {
    expect(r8d1336Ids()).toEqual(Object.keys(R8D1336))
  })

  it('r8d1336Level / isR8D1336 一致', () => {
    for (const key of Object.keys(R8D1336)) expect(r8d1336Level(key)).toBe(r8d1336Of(key)!.level)
    const hit = Object.keys(R8D1336).find((k) => r8d1336Level(k) >= 1)!
    expect(isR8D1336(hit)).toBe(true)
    expect(isR8D1336('nope')).toBe(false)
  })

  it('r8d1336Line 含文字', () => {
    const key = Object.keys(R8D1336)[0]
    expect(r8d1336Line(key)).toContain(r8d1336Of(key)!.text)
  })
})
