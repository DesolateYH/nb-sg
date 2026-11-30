import { describe, it, expect } from 'vitest'
import { R8D1798, r8d1798Of, r8d1798Line, r8d1798Level, isR8D1798, r8d1798Ids } from '../shared/social/npcR8d1798'

describe('NPC 毅力品', () => {
  it('每人都有毅力品记录', () => {
    for (const key of Object.keys(R8D1798)) {
      const v = r8d1798Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1798Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1798)[0]
    const v = r8d1798Of(key)!
    v.text = '污染'
    expect(r8d1798Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1798Of(bad)).toBeNull()
      expect(r8d1798Line(bad)).toBe('')
      expect(r8d1798Level(bad)).toBe(0)
      expect(isR8D1798(bad)).toBe(false)
    }
  })

  it('r8d1798Ids 与表键一致', () => {
    expect(r8d1798Ids()).toEqual(Object.keys(R8D1798))
  })

  it('r8d1798Level / isR8D1798 一致', () => {
    for (const key of Object.keys(R8D1798)) expect(r8d1798Level(key)).toBe(r8d1798Of(key)!.level)
    const hit = Object.keys(R8D1798).find((k) => r8d1798Level(k) >= 3)!
    expect(isR8D1798(hit)).toBe(true)
    expect(isR8D1798('nope')).toBe(false)
  })

  it('r8d1798Line 含文字', () => {
    const key = Object.keys(R8D1798)[0]
    expect(r8d1798Line(key)).toContain(r8d1798Of(key)!.text)
  })
})
