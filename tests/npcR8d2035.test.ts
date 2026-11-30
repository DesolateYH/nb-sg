import { describe, it, expect } from 'vitest'
import { R8D2035, r8d2035Of, r8d2035Line, r8d2035Level, isR8D2035, r8d2035Ids } from '../shared/social/npcR8d2035'

describe('NPC 豁达风', () => {
  it('每人都有豁达风记录', () => {
    for (const key of Object.keys(R8D2035)) {
      const v = r8d2035Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2035Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2035)[0]
    const v = r8d2035Of(key)!
    v.text = '污染'
    expect(r8d2035Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2035Of(bad)).toBeNull()
      expect(r8d2035Line(bad)).toBe('')
      expect(r8d2035Level(bad)).toBe(0)
      expect(isR8D2035(bad)).toBe(false)
    }
  })

  it('r8d2035Ids 与表键一致', () => {
    expect(r8d2035Ids()).toEqual(Object.keys(R8D2035))
  })

  it('r8d2035Level / isR8D2035 一致', () => {
    for (const key of Object.keys(R8D2035)) expect(r8d2035Level(key)).toBe(r8d2035Of(key)!.level)
    const hit = Object.keys(R8D2035).find((k) => r8d2035Level(k) >= 5)!
    expect(isR8D2035(hit)).toBe(true)
    expect(isR8D2035('nope')).toBe(false)
  })

  it('r8d2035Line 含文字', () => {
    const key = Object.keys(R8D2035)[0]
    expect(r8d2035Line(key)).toContain(r8d2035Of(key)!.text)
  })
})
