import { describe, it, expect } from 'vitest'
import { R8D2184, r8d2184Of, r8d2184Line, r8d2184Level, isR8D2184, r8d2184Ids } from '../shared/social/npcR8d2184'

describe('NPC 朴素姿', () => {
  it('每人都有朴素姿记录', () => {
    for (const key of Object.keys(R8D2184)) {
      const v = r8d2184Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2184Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2184)[0]
    const v = r8d2184Of(key)!
    v.text = '污染'
    expect(r8d2184Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2184Of(bad)).toBeNull()
      expect(r8d2184Line(bad)).toBe('')
      expect(r8d2184Level(bad)).toBe(0)
      expect(isR8D2184(bad)).toBe(false)
    }
  })

  it('r8d2184Ids 与表键一致', () => {
    expect(r8d2184Ids()).toEqual(Object.keys(R8D2184))
  })

  it('r8d2184Level / isR8D2184 一致', () => {
    for (const key of Object.keys(R8D2184)) expect(r8d2184Level(key)).toBe(r8d2184Of(key)!.level)
    const hit = Object.keys(R8D2184).find((k) => r8d2184Level(k) >= 4)!
    expect(isR8D2184(hit)).toBe(true)
    expect(isR8D2184('nope')).toBe(false)
  })

  it('r8d2184Line 含文字', () => {
    const key = Object.keys(R8D2184)[0]
    expect(r8d2184Line(key)).toContain(r8d2184Of(key)!.text)
  })
})
