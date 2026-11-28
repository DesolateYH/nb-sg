import { describe, it, expect } from 'vitest'
import { R8D0093, r8d0093Of, r8d0093Line, r8d0093Level, isR8D0093, r8d0093Ids } from '../shared/social/npcR8d0093'

describe('NPC 无私度', () => {
  it('每人都有无私度记录', () => {
    for (const key of Object.keys(R8D0093)) {
      const v = r8d0093Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0093Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0093)[0]
    const v = r8d0093Of(key)!
    v.text = '污染'
    expect(r8d0093Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0093Of(bad)).toBeNull()
      expect(r8d0093Line(bad)).toBe('')
      expect(r8d0093Level(bad)).toBe(0)
      expect(isR8D0093(bad)).toBe(false)
    }
  })

  it('r8d0093Ids 与表键一致', () => {
    expect(r8d0093Ids()).toEqual(Object.keys(R8D0093))
  })

  it('r8d0093Level / isR8D0093 一致', () => {
    for (const key of Object.keys(R8D0093)) expect(r8d0093Level(key)).toBe(r8d0093Of(key)!.level)
    const hit = Object.keys(R8D0093).find((k) => r8d0093Level(k) >= 3)!
    expect(isR8D0093(hit)).toBe(true)
    expect(isR8D0093('nope')).toBe(false)
  })

  it('r8d0093Line 含文字', () => {
    const key = Object.keys(R8D0093)[0]
    expect(r8d0093Line(key)).toContain(r8d0093Of(key)!.text)
  })
})
