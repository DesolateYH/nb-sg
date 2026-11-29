import { describe, it, expect } from 'vitest'
import { R8D0950, r8d0950Of, r8d0950Line, r8d0950Level, isR8D0950, r8d0950Ids } from '../shared/social/npcR8d0950'

describe('NPC 世故锋', () => {
  it('每人都有世故锋记录', () => {
    for (const key of Object.keys(R8D0950)) {
      const v = r8d0950Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0950Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0950)[0]
    const v = r8d0950Of(key)!
    v.text = '污染'
    expect(r8d0950Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0950Of(bad)).toBeNull()
      expect(r8d0950Line(bad)).toBe('')
      expect(r8d0950Level(bad)).toBe(0)
      expect(isR8D0950(bad)).toBe(false)
    }
  })

  it('r8d0950Ids 与表键一致', () => {
    expect(r8d0950Ids()).toEqual(Object.keys(R8D0950))
  })

  it('r8d0950Level / isR8D0950 一致', () => {
    for (const key of Object.keys(R8D0950)) expect(r8d0950Level(key)).toBe(r8d0950Of(key)!.level)
    const hit = Object.keys(R8D0950).find((k) => r8d0950Level(k) >= 5)!
    expect(isR8D0950(hit)).toBe(true)
    expect(isR8D0950('nope')).toBe(false)
  })

  it('r8d0950Line 含文字', () => {
    const key = Object.keys(R8D0950)[0]
    expect(r8d0950Line(key)).toContain(r8d0950Of(key)!.text)
  })
})
