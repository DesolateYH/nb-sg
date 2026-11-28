import { describe, it, expect } from 'vitest'
import { R8D0035, r8d0035Of, r8d0035Line, r8d0035Level, isR8D0035, r8d0035Ids } from '../shared/social/npcR8d0035'

describe('NPC 豁达度', () => {
  it('每人都有豁达度记录', () => {
    for (const key of Object.keys(R8D0035)) {
      const v = r8d0035Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0035Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0035)[0]
    const v = r8d0035Of(key)!
    v.text = '污染'
    expect(r8d0035Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0035Of(bad)).toBeNull()
      expect(r8d0035Line(bad)).toBe('')
      expect(r8d0035Level(bad)).toBe(0)
      expect(isR8D0035(bad)).toBe(false)
    }
  })

  it('r8d0035Ids 与表键一致', () => {
    expect(r8d0035Ids()).toEqual(Object.keys(R8D0035))
  })

  it('r8d0035Level / isR8D0035 一致', () => {
    for (const key of Object.keys(R8D0035)) expect(r8d0035Level(key)).toBe(r8d0035Of(key)!.level)
    const hit = Object.keys(R8D0035).find((k) => r8d0035Level(k) >= 5)!
    expect(isR8D0035(hit)).toBe(true)
    expect(isR8D0035('nope')).toBe(false)
  })

  it('r8d0035Line 含文字', () => {
    const key = Object.keys(R8D0035)[0]
    expect(r8d0035Line(key)).toContain(r8d0035Of(key)!.text)
  })
})
