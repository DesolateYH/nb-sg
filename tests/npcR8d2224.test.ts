import { describe, it, expect } from 'vitest'
import { R8D2224, r8d2224Of, r8d2224Line, r8d2224Level, isR8D2224, r8d2224Ids } from '../shared/social/npcR8d2224'

describe('NPC 细心态', () => {
  it('每人都有细心态记录', () => {
    for (const key of Object.keys(R8D2224)) {
      const v = r8d2224Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2224Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2224)[0]
    const v = r8d2224Of(key)!
    v.text = '污染'
    expect(r8d2224Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2224Of(bad)).toBeNull()
      expect(r8d2224Line(bad)).toBe('')
      expect(r8d2224Level(bad)).toBe(0)
      expect(isR8D2224(bad)).toBe(false)
    }
  })

  it('r8d2224Ids 与表键一致', () => {
    expect(r8d2224Ids()).toEqual(Object.keys(R8D2224))
  })

  it('r8d2224Level / isR8D2224 一致', () => {
    for (const key of Object.keys(R8D2224)) expect(r8d2224Level(key)).toBe(r8d2224Of(key)!.level)
    const hit = Object.keys(R8D2224).find((k) => r8d2224Level(k) >= 4)!
    expect(isR8D2224(hit)).toBe(true)
    expect(isR8D2224('nope')).toBe(false)
  })

  it('r8d2224Line 含文字', () => {
    const key = Object.keys(R8D2224)[0]
    expect(r8d2224Line(key)).toContain(r8d2224Of(key)!.text)
  })
})
