import { describe, it, expect } from 'vitest'
import { R8D1587, r8d1587Of, r8d1587Line, r8d1587Level, isR8D1587, r8d1587Ids } from '../shared/social/npcR8d1587'

describe('NPC 廉洁见', () => {
  it('每人都有廉洁见记录', () => {
    for (const key of Object.keys(R8D1587)) {
      const v = r8d1587Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1587Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1587)[0]
    const v = r8d1587Of(key)!
    v.text = '污染'
    expect(r8d1587Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1587Of(bad)).toBeNull()
      expect(r8d1587Line(bad)).toBe('')
      expect(r8d1587Level(bad)).toBe(0)
      expect(isR8D1587(bad)).toBe(false)
    }
  })

  it('r8d1587Ids 与表键一致', () => {
    expect(r8d1587Ids()).toEqual(Object.keys(R8D1587))
  })

  it('r8d1587Level / isR8D1587 一致', () => {
    for (const key of Object.keys(R8D1587)) expect(r8d1587Level(key)).toBe(r8d1587Of(key)!.level)
    const hit = Object.keys(R8D1587).find((k) => r8d1587Level(k) >= 2)!
    expect(isR8D1587(hit)).toBe(true)
    expect(isR8D1587('nope')).toBe(false)
  })

  it('r8d1587Line 含文字', () => {
    const key = Object.keys(R8D1587)[0]
    expect(r8d1587Line(key)).toContain(r8d1587Of(key)!.text)
  })
})
