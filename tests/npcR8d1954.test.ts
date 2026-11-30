import { describe, it, expect } from 'vitest'
import { R8D1954, r8d1954Of, r8d1954Line, r8d1954Level, isR8D1954, r8d1954Ids } from '../shared/social/npcR8d1954'

describe('NPC 仗义怀', () => {
  it('每人都有仗义怀记录', () => {
    for (const key of Object.keys(R8D1954)) {
      const v = r8d1954Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1954Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1954)[0]
    const v = r8d1954Of(key)!
    v.text = '污染'
    expect(r8d1954Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1954Of(bad)).toBeNull()
      expect(r8d1954Line(bad)).toBe('')
      expect(r8d1954Level(bad)).toBe(0)
      expect(isR8D1954(bad)).toBe(false)
    }
  })

  it('r8d1954Ids 与表键一致', () => {
    expect(r8d1954Ids()).toEqual(Object.keys(R8D1954))
  })

  it('r8d1954Level / isR8D1954 一致', () => {
    for (const key of Object.keys(R8D1954)) expect(r8d1954Level(key)).toBe(r8d1954Of(key)!.level)
    const hit = Object.keys(R8D1954).find((k) => r8d1954Level(k) >= 4)!
    expect(isR8D1954(hit)).toBe(true)
    expect(isR8D1954('nope')).toBe(false)
  })

  it('r8d1954Line 含文字', () => {
    const key = Object.keys(R8D1954)[0]
    expect(r8d1954Line(key)).toContain(r8d1954Of(key)!.text)
  })
})
