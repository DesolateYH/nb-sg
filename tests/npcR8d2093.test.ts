import { describe, it, expect } from 'vitest'
import { R8D2093, r8d2093Of, r8d2093Line, r8d2093Level, isR8D2093, r8d2093Ids } from '../shared/social/npcR8d2093'

describe('NPC 无私风', () => {
  it('每人都有无私风记录', () => {
    for (const key of Object.keys(R8D2093)) {
      const v = r8d2093Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2093Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2093)[0]
    const v = r8d2093Of(key)!
    v.text = '污染'
    expect(r8d2093Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2093Of(bad)).toBeNull()
      expect(r8d2093Line(bad)).toBe('')
      expect(r8d2093Level(bad)).toBe(0)
      expect(isR8D2093(bad)).toBe(false)
    }
  })

  it('r8d2093Ids 与表键一致', () => {
    expect(r8d2093Ids()).toEqual(Object.keys(R8D2093))
  })

  it('r8d2093Level / isR8D2093 一致', () => {
    for (const key of Object.keys(R8D2093)) expect(r8d2093Level(key)).toBe(r8d2093Of(key)!.level)
    const hit = Object.keys(R8D2093).find((k) => r8d2093Level(k) >= 3)!
    expect(isR8D2093(hit)).toBe(true)
    expect(isR8D2093('nope')).toBe(false)
  })

  it('r8d2093Line 含文字', () => {
    const key = Object.keys(R8D2093)[0]
    expect(r8d2093Line(key)).toContain(r8d2093Of(key)!.text)
  })
})
