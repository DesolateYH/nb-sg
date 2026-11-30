import { describe, it, expect } from 'vitest'
import { R8D1933, r8d1933Of, r8d1933Line, r8d1933Level, isR8D1933, r8d1933Ids } from '../shared/social/npcR8d1933'

describe('NPC 开朗怀', () => {
  it('每人都有开朗怀记录', () => {
    for (const key of Object.keys(R8D1933)) {
      const v = r8d1933Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1933Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1933)[0]
    const v = r8d1933Of(key)!
    v.text = '污染'
    expect(r8d1933Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1933Of(bad)).toBeNull()
      expect(r8d1933Line(bad)).toBe('')
      expect(r8d1933Level(bad)).toBe(0)
      expect(isR8D1933(bad)).toBe(false)
    }
  })

  it('r8d1933Ids 与表键一致', () => {
    expect(r8d1933Ids()).toEqual(Object.keys(R8D1933))
  })

  it('r8d1933Level / isR8D1933 一致', () => {
    for (const key of Object.keys(R8D1933)) expect(r8d1933Level(key)).toBe(r8d1933Of(key)!.level)
    const hit = Object.keys(R8D1933).find((k) => r8d1933Level(k) >= 3)!
    expect(isR8D1933(hit)).toBe(true)
    expect(isR8D1933('nope')).toBe(false)
  })

  it('r8d1933Line 含文字', () => {
    const key = Object.keys(R8D1933)[0]
    expect(r8d1933Line(key)).toContain(r8d1933Of(key)!.text)
  })
})
