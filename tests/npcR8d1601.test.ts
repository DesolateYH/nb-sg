import { describe, it, expect } from 'vitest'
import { R8D1601, r8d1601Of, r8d1601Line, r8d1601Level, isR8D1601, r8d1601Ids } from '../shared/social/npcR8d1601'

describe('NPC 聪慧识', () => {
  it('每人都有聪慧识记录', () => {
    for (const key of Object.keys(R8D1601)) {
      const v = r8d1601Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1601Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1601)[0]
    const v = r8d1601Of(key)!
    v.text = '污染'
    expect(r8d1601Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1601Of(bad)).toBeNull()
      expect(r8d1601Line(bad)).toBe('')
      expect(r8d1601Level(bad)).toBe(0)
      expect(isR8D1601(bad)).toBe(false)
    }
  })

  it('r8d1601Ids 与表键一致', () => {
    expect(r8d1601Ids()).toEqual(Object.keys(R8D1601))
  })

  it('r8d1601Level / isR8D1601 一致', () => {
    for (const key of Object.keys(R8D1601)) expect(r8d1601Level(key)).toBe(r8d1601Of(key)!.level)
    const hit = Object.keys(R8D1601).find((k) => r8d1601Level(k) >= 1)!
    expect(isR8D1601(hit)).toBe(true)
    expect(isR8D1601('nope')).toBe(false)
  })

  it('r8d1601Line 含文字', () => {
    const key = Object.keys(R8D1601)[0]
    expect(r8d1601Line(key)).toContain(r8d1601Of(key)!.text)
  })
})
