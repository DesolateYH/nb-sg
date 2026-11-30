import { describe, it, expect } from 'vitest'
import { R8D1122, r8d1122Of, r8d1122Line, r8d1122Level, isR8D1122, r8d1122Ids } from '../shared/social/npcR8d1122'

describe('NPC 严谨情', () => {
  it('每人都有严谨情记录', () => {
    for (const key of Object.keys(R8D1122)) {
      const v = r8d1122Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1122Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1122)[0]
    const v = r8d1122Of(key)!
    v.text = '污染'
    expect(r8d1122Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1122Of(bad)).toBeNull()
      expect(r8d1122Line(bad)).toBe('')
      expect(r8d1122Level(bad)).toBe(0)
      expect(isR8D1122(bad)).toBe(false)
    }
  })

  it('r8d1122Ids 与表键一致', () => {
    expect(r8d1122Ids()).toEqual(Object.keys(R8D1122))
  })

  it('r8d1122Level / isR8D1122 一致', () => {
    for (const key of Object.keys(R8D1122)) expect(r8d1122Level(key)).toBe(r8d1122Of(key)!.level)
    const hit = Object.keys(R8D1122).find((k) => r8d1122Level(k) >= 2)!
    expect(isR8D1122(hit)).toBe(true)
    expect(isR8D1122('nope')).toBe(false)
  })

  it('r8d1122Line 含文字', () => {
    const key = Object.keys(R8D1122)[0]
    expect(r8d1122Line(key)).toContain(r8d1122Of(key)!.text)
  })
})
