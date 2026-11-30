import { describe, it, expect } from 'vitest'
import { R8D1093, r8d1093Of, r8d1093Line, r8d1093Level, isR8D1093, r8d1093Ids } from '../shared/social/npcR8d1093'

describe('NPC 无私志', () => {
  it('每人都有无私志记录', () => {
    for (const key of Object.keys(R8D1093)) {
      const v = r8d1093Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1093Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1093)[0]
    const v = r8d1093Of(key)!
    v.text = '污染'
    expect(r8d1093Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1093Of(bad)).toBeNull()
      expect(r8d1093Line(bad)).toBe('')
      expect(r8d1093Level(bad)).toBe(0)
      expect(isR8D1093(bad)).toBe(false)
    }
  })

  it('r8d1093Ids 与表键一致', () => {
    expect(r8d1093Ids()).toEqual(Object.keys(R8D1093))
  })

  it('r8d1093Level / isR8D1093 一致', () => {
    for (const key of Object.keys(R8D1093)) expect(r8d1093Level(key)).toBe(r8d1093Of(key)!.level)
    const hit = Object.keys(R8D1093).find((k) => r8d1093Level(k) >= 3)!
    expect(isR8D1093(hit)).toBe(true)
    expect(isR8D1093('nope')).toBe(false)
  })

  it('r8d1093Line 含文字', () => {
    const key = Object.keys(R8D1093)[0]
    expect(r8d1093Line(key)).toContain(r8d1093Of(key)!.text)
  })
})
