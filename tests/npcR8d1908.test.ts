import { describe, it, expect } from 'vitest'
import { R8D1908, r8d1908Of, r8d1908Line, r8d1908Level, isR8D1908, r8d1908Ids } from '../shared/social/npcR8d1908'

describe('NPC 沉稳怀', () => {
  it('每人都有沉稳怀记录', () => {
    for (const key of Object.keys(R8D1908)) {
      const v = r8d1908Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1908Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1908)[0]
    const v = r8d1908Of(key)!
    v.text = '污染'
    expect(r8d1908Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1908Of(bad)).toBeNull()
      expect(r8d1908Line(bad)).toBe('')
      expect(r8d1908Level(bad)).toBe(0)
      expect(isR8D1908(bad)).toBe(false)
    }
  })

  it('r8d1908Ids 与表键一致', () => {
    expect(r8d1908Ids()).toEqual(Object.keys(R8D1908))
  })

  it('r8d1908Level / isR8D1908 一致', () => {
    for (const key of Object.keys(R8D1908)) expect(r8d1908Level(key)).toBe(r8d1908Of(key)!.level)
    const hit = Object.keys(R8D1908).find((k) => r8d1908Level(k) >= 3)!
    expect(isR8D1908(hit)).toBe(true)
    expect(isR8D1908('nope')).toBe(false)
  })

  it('r8d1908Line 含文字', () => {
    const key = Object.keys(R8D1908)[0]
    expect(r8d1908Line(key)).toContain(r8d1908Of(key)!.text)
  })
})
