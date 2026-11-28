import { describe, it, expect } from 'vitest'
import { R8D0587, r8d0587Of, r8d0587Line, r8d0587Level, isR8D0587, r8d0587Ids } from '../shared/social/npcR8d0587'

describe('NPC 廉洁神', () => {
  it('每人都有廉洁神记录', () => {
    for (const key of Object.keys(R8D0587)) {
      const v = r8d0587Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0587Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0587)[0]
    const v = r8d0587Of(key)!
    v.text = '污染'
    expect(r8d0587Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0587Of(bad)).toBeNull()
      expect(r8d0587Line(bad)).toBe('')
      expect(r8d0587Level(bad)).toBe(0)
      expect(isR8D0587(bad)).toBe(false)
    }
  })

  it('r8d0587Ids 与表键一致', () => {
    expect(r8d0587Ids()).toEqual(Object.keys(R8D0587))
  })

  it('r8d0587Level / isR8D0587 一致', () => {
    for (const key of Object.keys(R8D0587)) expect(r8d0587Level(key)).toBe(r8d0587Of(key)!.level)
    const hit = Object.keys(R8D0587).find((k) => r8d0587Level(k) >= 2)!
    expect(isR8D0587(hit)).toBe(true)
    expect(isR8D0587('nope')).toBe(false)
  })

  it('r8d0587Line 含文字', () => {
    const key = Object.keys(R8D0587)[0]
    expect(r8d0587Line(key)).toContain(r8d0587Of(key)!.text)
  })
})
