import { describe, it, expect } from 'vitest'
import { R8D1977, r8d1977Of, r8d1977Line, r8d1977Level, isR8D1977, r8d1977Ids } from '../shared/social/npcR8d1977'

describe('NPC 坦率怀', () => {
  it('每人都有坦率怀记录', () => {
    for (const key of Object.keys(R8D1977)) {
      const v = r8d1977Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1977Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1977)[0]
    const v = r8d1977Of(key)!
    v.text = '污染'
    expect(r8d1977Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1977Of(bad)).toBeNull()
      expect(r8d1977Line(bad)).toBe('')
      expect(r8d1977Level(bad)).toBe(0)
      expect(isR8D1977(bad)).toBe(false)
    }
  })

  it('r8d1977Ids 与表键一致', () => {
    expect(r8d1977Ids()).toEqual(Object.keys(R8D1977))
  })

  it('r8d1977Level / isR8D1977 一致', () => {
    for (const key of Object.keys(R8D1977)) expect(r8d1977Level(key)).toBe(r8d1977Of(key)!.level)
    const hit = Object.keys(R8D1977).find((k) => r8d1977Level(k) >= 2)!
    expect(isR8D1977(hit)).toBe(true)
    expect(isR8D1977('nope')).toBe(false)
  })

  it('r8d1977Line 含文字', () => {
    const key = Object.keys(R8D1977)[0]
    expect(r8d1977Line(key)).toContain(r8d1977Of(key)!.text)
  })
})
