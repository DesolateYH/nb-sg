import { describe, it, expect } from 'vitest'
import { R8D2587, r8d2587Of, r8d2587Line, r8d2587Level, isR8D2587, r8d2587Ids } from '../shared/social/npcR8d2587'

describe('NPC 廉洁锐', () => {
  it('每人都有廉洁锐记录', () => {
    for (const key of Object.keys(R8D2587)) {
      const v = r8d2587Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2587Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2587)[0]
    const v = r8d2587Of(key)!
    v.text = '污染'
    expect(r8d2587Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2587Of(bad)).toBeNull()
      expect(r8d2587Line(bad)).toBe('')
      expect(r8d2587Level(bad)).toBe(0)
      expect(isR8D2587(bad)).toBe(false)
    }
  })

  it('r8d2587Ids 与表键一致', () => {
    expect(r8d2587Ids()).toEqual(Object.keys(R8D2587))
  })

  it('r8d2587Level / isR8D2587 一致', () => {
    for (const key of Object.keys(R8D2587)) expect(r8d2587Level(key)).toBe(r8d2587Of(key)!.level)
    const hit = Object.keys(R8D2587).find((k) => r8d2587Level(k) >= 2)!
    expect(isR8D2587(hit)).toBe(true)
    expect(isR8D2587('nope')).toBe(false)
  })

  it('r8d2587Line 含文字', () => {
    const key = Object.keys(R8D2587)[0]
    expect(r8d2587Line(key)).toContain(r8d2587Of(key)!.text)
  })
})
