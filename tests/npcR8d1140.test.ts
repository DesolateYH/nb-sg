import { describe, it, expect } from 'vitest'
import { R8D1140, r8d1140Of, r8d1140Line, r8d1140Level, isR8D1140, r8d1140Ids } from '../shared/social/npcR8d1140'

describe('NPC 亲切情', () => {
  it('每人都有亲切情记录', () => {
    for (const key of Object.keys(R8D1140)) {
      const v = r8d1140Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1140Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1140)[0]
    const v = r8d1140Of(key)!
    v.text = '污染'
    expect(r8d1140Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1140Of(bad)).toBeNull()
      expect(r8d1140Line(bad)).toBe('')
      expect(r8d1140Level(bad)).toBe(0)
      expect(isR8D1140(bad)).toBe(false)
    }
  })

  it('r8d1140Ids 与表键一致', () => {
    expect(r8d1140Ids()).toEqual(Object.keys(R8D1140))
  })

  it('r8d1140Level / isR8D1140 一致', () => {
    for (const key of Object.keys(R8D1140)) expect(r8d1140Level(key)).toBe(r8d1140Of(key)!.level)
    const hit = Object.keys(R8D1140).find((k) => r8d1140Level(k) >= 5)!
    expect(isR8D1140(hit)).toBe(true)
    expect(isR8D1140('nope')).toBe(false)
  })

  it('r8d1140Line 含文字', () => {
    const key = Object.keys(R8D1140)[0]
    expect(r8d1140Line(key)).toContain(r8d1140Of(key)!.text)
  })
})
