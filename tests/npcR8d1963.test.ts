import { describe, it, expect } from 'vitest'
import { R8D1963, r8d1963Of, r8d1963Line, r8d1963Level, isR8D1963, r8d1963Ids } from '../shared/social/npcR8d1963'

describe('NPC 风趣怀', () => {
  it('每人都有风趣怀记录', () => {
    for (const key of Object.keys(R8D1963)) {
      const v = r8d1963Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1963Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1963)[0]
    const v = r8d1963Of(key)!
    v.text = '污染'
    expect(r8d1963Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1963Of(bad)).toBeNull()
      expect(r8d1963Line(bad)).toBe('')
      expect(r8d1963Level(bad)).toBe(0)
      expect(isR8D1963(bad)).toBe(false)
    }
  })

  it('r8d1963Ids 与表键一致', () => {
    expect(r8d1963Ids()).toEqual(Object.keys(R8D1963))
  })

  it('r8d1963Level / isR8D1963 一致', () => {
    for (const key of Object.keys(R8D1963)) expect(r8d1963Level(key)).toBe(r8d1963Of(key)!.level)
    const hit = Object.keys(R8D1963).find((k) => r8d1963Level(k) >= 3)!
    expect(isR8D1963(hit)).toBe(true)
    expect(isR8D1963('nope')).toBe(false)
  })

  it('r8d1963Line 含文字', () => {
    const key = Object.keys(R8D1963)[0]
    expect(r8d1963Line(key)).toContain(r8d1963Of(key)!.text)
  })
})
