import { describe, it, expect } from 'vitest'
import { R8D1997, r8d1997Of, r8d1997Line, r8d1997Level, isR8D1997, r8d1997Ids } from '../shared/social/npcR8d1997'

describe('NPC 恒心怀', () => {
  it('每人都有恒心怀记录', () => {
    for (const key of Object.keys(R8D1997)) {
      const v = r8d1997Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1997Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1997)[0]
    const v = r8d1997Of(key)!
    v.text = '污染'
    expect(r8d1997Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1997Of(bad)).toBeNull()
      expect(r8d1997Line(bad)).toBe('')
      expect(r8d1997Level(bad)).toBe(0)
      expect(isR8D1997(bad)).toBe(false)
    }
  })

  it('r8d1997Ids 与表键一致', () => {
    expect(r8d1997Ids()).toEqual(Object.keys(R8D1997))
  })

  it('r8d1997Level / isR8D1997 一致', () => {
    for (const key of Object.keys(R8D1997)) expect(r8d1997Level(key)).toBe(r8d1997Of(key)!.level)
    const hit = Object.keys(R8D1997).find((k) => r8d1997Level(k) >= 2)!
    expect(isR8D1997(hit)).toBe(true)
    expect(isR8D1997('nope')).toBe(false)
  })

  it('r8d1997Line 含文字', () => {
    const key = Object.keys(R8D1997)[0]
    expect(r8d1997Line(key)).toContain(r8d1997Of(key)!.text)
  })
})
