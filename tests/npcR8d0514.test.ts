import { describe, it, expect } from 'vitest'
import { R8D0514, r8d0514Of, r8d0514Line, r8d0514Level, isR8D0514, r8d0514Ids } from '../shared/social/npcR8d0514'

describe('NPC 决绝神', () => {
  it('每人都有决绝神记录', () => {
    for (const key of Object.keys(R8D0514)) {
      const v = r8d0514Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0514Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0514)[0]
    const v = r8d0514Of(key)!
    v.text = '污染'
    expect(r8d0514Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0514Of(bad)).toBeNull()
      expect(r8d0514Line(bad)).toBe('')
      expect(r8d0514Level(bad)).toBe(0)
      expect(isR8D0514(bad)).toBe(false)
    }
  })

  it('r8d0514Ids 与表键一致', () => {
    expect(r8d0514Ids()).toEqual(Object.keys(R8D0514))
  })

  it('r8d0514Level / isR8D0514 一致', () => {
    for (const key of Object.keys(R8D0514)) expect(r8d0514Level(key)).toBe(r8d0514Of(key)!.level)
    const hit = Object.keys(R8D0514).find((k) => r8d0514Level(k) >= 4)!
    expect(isR8D0514(hit)).toBe(true)
    expect(isR8D0514('nope')).toBe(false)
  })

  it('r8d0514Line 含文字', () => {
    const key = Object.keys(R8D0514)[0]
    expect(r8d0514Line(key)).toContain(r8d0514Of(key)!.text)
  })
})
