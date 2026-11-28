import { describe, it, expect } from 'vitest'
import { R8D0272, r8d0272Of, r8d0272Line, r8d0272Level, isR8D0272, r8d0272Ids } from '../shared/social/npcR8d0272'

describe('NPC 豪爽性', () => {
  it('每人都有豪爽性记录', () => {
    for (const key of Object.keys(R8D0272)) {
      const v = r8d0272Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0272Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0272)[0]
    const v = r8d0272Of(key)!
    v.text = '污染'
    expect(r8d0272Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0272Of(bad)).toBeNull()
      expect(r8d0272Line(bad)).toBe('')
      expect(r8d0272Level(bad)).toBe(0)
      expect(isR8D0272(bad)).toBe(false)
    }
  })

  it('r8d0272Ids 与表键一致', () => {
    expect(r8d0272Ids()).toEqual(Object.keys(R8D0272))
  })

  it('r8d0272Level / isR8D0272 一致', () => {
    for (const key of Object.keys(R8D0272)) expect(r8d0272Level(key)).toBe(r8d0272Of(key)!.level)
    const hit = Object.keys(R8D0272).find((k) => r8d0272Level(k) >= 2)!
    expect(isR8D0272(hit)).toBe(true)
    expect(isR8D0272('nope')).toBe(false)
  })

  it('r8d0272Line 含文字', () => {
    const key = Object.keys(R8D0272)[0]
    expect(r8d0272Line(key)).toContain(r8d0272Of(key)!.text)
  })
})
