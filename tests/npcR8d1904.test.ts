import { describe, it, expect } from 'vitest'
import { R8D1904, r8d1904Of, r8d1904Line, r8d1904Level, isR8D1904, r8d1904Ids } from '../shared/social/npcR8d1904'

describe('NPC 伶俐怀', () => {
  it('每人都有伶俐怀记录', () => {
    for (const key of Object.keys(R8D1904)) {
      const v = r8d1904Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1904Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1904)[0]
    const v = r8d1904Of(key)!
    v.text = '污染'
    expect(r8d1904Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1904Of(bad)).toBeNull()
      expect(r8d1904Line(bad)).toBe('')
      expect(r8d1904Level(bad)).toBe(0)
      expect(isR8D1904(bad)).toBe(false)
    }
  })

  it('r8d1904Ids 与表键一致', () => {
    expect(r8d1904Ids()).toEqual(Object.keys(R8D1904))
  })

  it('r8d1904Level / isR8D1904 一致', () => {
    for (const key of Object.keys(R8D1904)) expect(r8d1904Level(key)).toBe(r8d1904Of(key)!.level)
    const hit = Object.keys(R8D1904).find((k) => r8d1904Level(k) >= 4)!
    expect(isR8D1904(hit)).toBe(true)
    expect(isR8D1904('nope')).toBe(false)
  })

  it('r8d1904Line 含文字', () => {
    const key = Object.keys(R8D1904)[0]
    expect(r8d1904Line(key)).toContain(r8d1904Of(key)!.text)
  })
})
