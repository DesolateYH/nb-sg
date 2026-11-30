import { describe, it, expect } from 'vitest'
import { R8D1184, r8d1184Of, r8d1184Line, r8d1184Level, isR8D1184, r8d1184Ids } from '../shared/social/npcR8d1184'

describe('NPC 朴素情', () => {
  it('每人都有朴素情记录', () => {
    for (const key of Object.keys(R8D1184)) {
      const v = r8d1184Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1184Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1184)[0]
    const v = r8d1184Of(key)!
    v.text = '污染'
    expect(r8d1184Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1184Of(bad)).toBeNull()
      expect(r8d1184Line(bad)).toBe('')
      expect(r8d1184Level(bad)).toBe(0)
      expect(isR8D1184(bad)).toBe(false)
    }
  })

  it('r8d1184Ids 与表键一致', () => {
    expect(r8d1184Ids()).toEqual(Object.keys(R8D1184))
  })

  it('r8d1184Level / isR8D1184 一致', () => {
    for (const key of Object.keys(R8D1184)) expect(r8d1184Level(key)).toBe(r8d1184Of(key)!.level)
    const hit = Object.keys(R8D1184).find((k) => r8d1184Level(k) >= 4)!
    expect(isR8D1184(hit)).toBe(true)
    expect(isR8D1184('nope')).toBe(false)
  })

  it('r8d1184Line 含文字', () => {
    const key = Object.keys(R8D1184)[0]
    expect(r8d1184Line(key)).toContain(r8d1184Of(key)!.text)
  })
})
