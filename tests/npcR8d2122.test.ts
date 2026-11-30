import { describe, it, expect } from 'vitest'
import { R8D2122, r8d2122Of, r8d2122Line, r8d2122Level, isR8D2122, r8d2122Ids } from '../shared/social/npcR8d2122'

describe('NPC 严谨姿', () => {
  it('每人都有严谨姿记录', () => {
    for (const key of Object.keys(R8D2122)) {
      const v = r8d2122Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2122Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2122)[0]
    const v = r8d2122Of(key)!
    v.text = '污染'
    expect(r8d2122Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2122Of(bad)).toBeNull()
      expect(r8d2122Line(bad)).toBe('')
      expect(r8d2122Level(bad)).toBe(0)
      expect(isR8D2122(bad)).toBe(false)
    }
  })

  it('r8d2122Ids 与表键一致', () => {
    expect(r8d2122Ids()).toEqual(Object.keys(R8D2122))
  })

  it('r8d2122Level / isR8D2122 一致', () => {
    for (const key of Object.keys(R8D2122)) expect(r8d2122Level(key)).toBe(r8d2122Of(key)!.level)
    const hit = Object.keys(R8D2122).find((k) => r8d2122Level(k) >= 2)!
    expect(isR8D2122(hit)).toBe(true)
    expect(isR8D2122('nope')).toBe(false)
  })

  it('r8d2122Line 含文字', () => {
    const key = Object.keys(R8D2122)[0]
    expect(r8d2122Line(key)).toContain(r8d2122Of(key)!.text)
  })
})
