import { describe, it, expect } from 'vitest'
import { R8D1910, r8d1910Of, r8d1910Line, r8d1910Level, isR8D1910, r8d1910Ids } from '../shared/social/npcR8d1910'

describe('NPC 冷静怀', () => {
  it('每人都有冷静怀记录', () => {
    for (const key of Object.keys(R8D1910)) {
      const v = r8d1910Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1910Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1910)[0]
    const v = r8d1910Of(key)!
    v.text = '污染'
    expect(r8d1910Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1910Of(bad)).toBeNull()
      expect(r8d1910Line(bad)).toBe('')
      expect(r8d1910Level(bad)).toBe(0)
      expect(isR8D1910(bad)).toBe(false)
    }
  })

  it('r8d1910Ids 与表键一致', () => {
    expect(r8d1910Ids()).toEqual(Object.keys(R8D1910))
  })

  it('r8d1910Level / isR8D1910 一致', () => {
    for (const key of Object.keys(R8D1910)) expect(r8d1910Level(key)).toBe(r8d1910Of(key)!.level)
    const hit = Object.keys(R8D1910).find((k) => r8d1910Level(k) >= 5)!
    expect(isR8D1910(hit)).toBe(true)
    expect(isR8D1910('nope')).toBe(false)
  })

  it('r8d1910Line 含文字', () => {
    const key = Object.keys(R8D1910)[0]
    expect(r8d1910Line(key)).toContain(r8d1910Of(key)!.text)
  })
})
