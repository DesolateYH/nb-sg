import { describe, it, expect } from 'vitest'
import { R8D1733, r8d1733Of, r8d1733Line, r8d1733Level, isR8D1733, r8d1733Ids } from '../shared/social/npcR8d1733'

describe('NPC 开朗品', () => {
  it('每人都有开朗品记录', () => {
    for (const key of Object.keys(R8D1733)) {
      const v = r8d1733Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1733Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1733)[0]
    const v = r8d1733Of(key)!
    v.text = '污染'
    expect(r8d1733Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1733Of(bad)).toBeNull()
      expect(r8d1733Line(bad)).toBe('')
      expect(r8d1733Level(bad)).toBe(0)
      expect(isR8D1733(bad)).toBe(false)
    }
  })

  it('r8d1733Ids 与表键一致', () => {
    expect(r8d1733Ids()).toEqual(Object.keys(R8D1733))
  })

  it('r8d1733Level / isR8D1733 一致', () => {
    for (const key of Object.keys(R8D1733)) expect(r8d1733Level(key)).toBe(r8d1733Of(key)!.level)
    const hit = Object.keys(R8D1733).find((k) => r8d1733Level(k) >= 3)!
    expect(isR8D1733(hit)).toBe(true)
    expect(isR8D1733('nope')).toBe(false)
  })

  it('r8d1733Line 含文字', () => {
    const key = Object.keys(R8D1733)[0]
    expect(r8d1733Line(key)).toContain(r8d1733Of(key)!.text)
  })
})
