import { describe, it, expect } from 'vitest'
import { R8D1941, r8d1941Of, r8d1941Line, r8d1941Level, isR8D1941, r8d1941Ids } from '../shared/social/npcR8d1941'

describe('NPC 谦逊怀', () => {
  it('每人都有谦逊怀记录', () => {
    for (const key of Object.keys(R8D1941)) {
      const v = r8d1941Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1941Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1941)[0]
    const v = r8d1941Of(key)!
    v.text = '污染'
    expect(r8d1941Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1941Of(bad)).toBeNull()
      expect(r8d1941Line(bad)).toBe('')
      expect(r8d1941Level(bad)).toBe(0)
      expect(isR8D1941(bad)).toBe(false)
    }
  })

  it('r8d1941Ids 与表键一致', () => {
    expect(r8d1941Ids()).toEqual(Object.keys(R8D1941))
  })

  it('r8d1941Level / isR8D1941 一致', () => {
    for (const key of Object.keys(R8D1941)) expect(r8d1941Level(key)).toBe(r8d1941Of(key)!.level)
    const hit = Object.keys(R8D1941).find((k) => r8d1941Level(k) >= 1)!
    expect(isR8D1941(hit)).toBe(true)
    expect(isR8D1941('nope')).toBe(false)
  })

  it('r8d1941Line 含文字', () => {
    const key = Object.keys(R8D1941)[0]
    expect(r8d1941Line(key)).toContain(r8d1941Of(key)!.text)
  })
})
