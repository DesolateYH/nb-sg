import { describe, it, expect } from 'vitest'
import { R8D1889, r8d1889Of, r8d1889Line, r8d1889Level, isR8D1889, r8d1889Ids } from '../shared/social/npcR8d1889'

describe('NPC 守信格', () => {
  it('每人都有守信格记录', () => {
    for (const key of Object.keys(R8D1889)) {
      const v = r8d1889Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1889Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1889)[0]
    const v = r8d1889Of(key)!
    v.text = '污染'
    expect(r8d1889Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1889Of(bad)).toBeNull()
      expect(r8d1889Line(bad)).toBe('')
      expect(r8d1889Level(bad)).toBe(0)
      expect(isR8D1889(bad)).toBe(false)
    }
  })

  it('r8d1889Ids 与表键一致', () => {
    expect(r8d1889Ids()).toEqual(Object.keys(R8D1889))
  })

  it('r8d1889Level / isR8D1889 一致', () => {
    for (const key of Object.keys(R8D1889)) expect(r8d1889Level(key)).toBe(r8d1889Of(key)!.level)
    const hit = Object.keys(R8D1889).find((k) => r8d1889Level(k) >= 4)!
    expect(isR8D1889(hit)).toBe(true)
    expect(isR8D1889('nope')).toBe(false)
  })

  it('r8d1889Line 含文字', () => {
    const key = Object.keys(R8D1889)[0]
    expect(r8d1889Line(key)).toContain(r8d1889Of(key)!.text)
  })
})
