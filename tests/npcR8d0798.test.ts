import { describe, it, expect } from 'vitest'
import { R8D0798, r8d0798Of, r8d0798Line, r8d0798Level, isR8D0798, r8d0798Ids } from '../shared/social/npcR8d0798'

describe('NPC 毅力骨', () => {
  it('每人都有毅力骨记录', () => {
    for (const key of Object.keys(R8D0798)) {
      const v = r8d0798Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0798Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0798)[0]
    const v = r8d0798Of(key)!
    v.text = '污染'
    expect(r8d0798Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0798Of(bad)).toBeNull()
      expect(r8d0798Line(bad)).toBe('')
      expect(r8d0798Level(bad)).toBe(0)
      expect(isR8D0798(bad)).toBe(false)
    }
  })

  it('r8d0798Ids 与表键一致', () => {
    expect(r8d0798Ids()).toEqual(Object.keys(R8D0798))
  })

  it('r8d0798Level / isR8D0798 一致', () => {
    for (const key of Object.keys(R8D0798)) expect(r8d0798Level(key)).toBe(r8d0798Of(key)!.level)
    const hit = Object.keys(R8D0798).find((k) => r8d0798Level(k) >= 3)!
    expect(isR8D0798(hit)).toBe(true)
    expect(isR8D0798('nope')).toBe(false)
  })

  it('r8d0798Line 含文字', () => {
    const key = Object.keys(R8D0798)[0]
    expect(r8d0798Line(key)).toContain(r8d0798Of(key)!.text)
  })
})
