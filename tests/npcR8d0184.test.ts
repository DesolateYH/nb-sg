import { describe, it, expect } from 'vitest'
import { R8D0184, r8d0184Of, r8d0184Line, r8d0184Level, isR8D0184, r8d0184Ids } from '../shared/social/npcR8d0184'

describe('NPC 朴素感', () => {
  it('每人都有朴素感记录', () => {
    for (const key of Object.keys(R8D0184)) {
      const v = r8d0184Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0184Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0184)[0]
    const v = r8d0184Of(key)!
    v.text = '污染'
    expect(r8d0184Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0184Of(bad)).toBeNull()
      expect(r8d0184Line(bad)).toBe('')
      expect(r8d0184Level(bad)).toBe(0)
      expect(isR8D0184(bad)).toBe(false)
    }
  })

  it('r8d0184Ids 与表键一致', () => {
    expect(r8d0184Ids()).toEqual(Object.keys(R8D0184))
  })

  it('r8d0184Level / isR8D0184 一致', () => {
    for (const key of Object.keys(R8D0184)) expect(r8d0184Level(key)).toBe(r8d0184Of(key)!.level)
    const hit = Object.keys(R8D0184).find((k) => r8d0184Level(k) >= 4)!
    expect(isR8D0184(hit)).toBe(true)
    expect(isR8D0184('nope')).toBe(false)
  })

  it('r8d0184Line 含文字', () => {
    const key = Object.keys(R8D0184)[0]
    expect(r8d0184Line(key)).toContain(r8d0184Of(key)!.text)
  })
})
