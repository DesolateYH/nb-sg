import { describe, it, expect } from 'vitest'
import { R8D1440, r8d1440Of, r8d1440Line, r8d1440Level, isR8D1440, r8d1440Ids } from '../shared/social/npcR8d1440'

describe('NPC 亲切思', () => {
  it('每人都有亲切思记录', () => {
    for (const key of Object.keys(R8D1440)) {
      const v = r8d1440Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1440Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1440)[0]
    const v = r8d1440Of(key)!
    v.text = '污染'
    expect(r8d1440Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1440Of(bad)).toBeNull()
      expect(r8d1440Line(bad)).toBe('')
      expect(r8d1440Level(bad)).toBe(0)
      expect(isR8D1440(bad)).toBe(false)
    }
  })

  it('r8d1440Ids 与表键一致', () => {
    expect(r8d1440Ids()).toEqual(Object.keys(R8D1440))
  })

  it('r8d1440Level / isR8D1440 一致', () => {
    for (const key of Object.keys(R8D1440)) expect(r8d1440Level(key)).toBe(r8d1440Of(key)!.level)
    const hit = Object.keys(R8D1440).find((k) => r8d1440Level(k) >= 5)!
    expect(isR8D1440(hit)).toBe(true)
    expect(isR8D1440('nope')).toBe(false)
  })

  it('r8d1440Line 含文字', () => {
    const key = Object.keys(R8D1440)[0]
    expect(r8d1440Line(key)).toContain(r8d1440Of(key)!.text)
  })
})
