import { describe, it, expect } from 'vitest'
import { R8D1436, r8d1436Of, r8d1436Line, r8d1436Level, isR8D1436, r8d1436Ids } from '../shared/social/npcR8d1436'

describe('NPC 大度思', () => {
  it('每人都有大度思记录', () => {
    for (const key of Object.keys(R8D1436)) {
      const v = r8d1436Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1436Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1436)[0]
    const v = r8d1436Of(key)!
    v.text = '污染'
    expect(r8d1436Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1436Of(bad)).toBeNull()
      expect(r8d1436Line(bad)).toBe('')
      expect(r8d1436Level(bad)).toBe(0)
      expect(isR8D1436(bad)).toBe(false)
    }
  })

  it('r8d1436Ids 与表键一致', () => {
    expect(r8d1436Ids()).toEqual(Object.keys(R8D1436))
  })

  it('r8d1436Level / isR8D1436 一致', () => {
    for (const key of Object.keys(R8D1436)) expect(r8d1436Level(key)).toBe(r8d1436Of(key)!.level)
    const hit = Object.keys(R8D1436).find((k) => r8d1436Level(k) >= 1)!
    expect(isR8D1436(hit)).toBe(true)
    expect(isR8D1436('nope')).toBe(false)
  })

  it('r8d1436Line 含文字', () => {
    const key = Object.keys(R8D1436)[0]
    expect(r8d1436Line(key)).toContain(r8d1436Of(key)!.text)
  })
})
