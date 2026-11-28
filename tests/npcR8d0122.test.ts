import { describe, it, expect } from 'vitest'
import { R8D0122, r8d0122Of, r8d0122Line, r8d0122Level, isR8D0122, r8d0122Ids } from '../shared/social/npcR8d0122'

describe('NPC 严谨感', () => {
  it('每人都有严谨感记录', () => {
    for (const key of Object.keys(R8D0122)) {
      const v = r8d0122Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0122Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0122)[0]
    const v = r8d0122Of(key)!
    v.text = '污染'
    expect(r8d0122Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0122Of(bad)).toBeNull()
      expect(r8d0122Line(bad)).toBe('')
      expect(r8d0122Level(bad)).toBe(0)
      expect(isR8D0122(bad)).toBe(false)
    }
  })

  it('r8d0122Ids 与表键一致', () => {
    expect(r8d0122Ids()).toEqual(Object.keys(R8D0122))
  })

  it('r8d0122Level / isR8D0122 一致', () => {
    for (const key of Object.keys(R8D0122)) expect(r8d0122Level(key)).toBe(r8d0122Of(key)!.level)
    const hit = Object.keys(R8D0122).find((k) => r8d0122Level(k) >= 2)!
    expect(isR8D0122(hit)).toBe(true)
    expect(isR8D0122('nope')).toBe(false)
  })

  it('r8d0122Line 含文字', () => {
    const key = Object.keys(R8D0122)[0]
    expect(r8d0122Line(key)).toContain(r8d0122Of(key)!.text)
  })
})
