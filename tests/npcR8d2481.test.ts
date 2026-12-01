import { describe, it, expect } from 'vitest'
import { R8D2481, r8d2481Of, r8d2481Line, r8d2481Level, isR8D2481, r8d2481Ids } from '../shared/social/npcR8d2481'

describe('NPC 体贴魄', () => {
  it('每人都有体贴魄记录', () => {
    for (const key of Object.keys(R8D2481)) {
      const v = r8d2481Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2481Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2481)[0]
    const v = r8d2481Of(key)!
    v.text = '污染'
    expect(r8d2481Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2481Of(bad)).toBeNull()
      expect(r8d2481Line(bad)).toBe('')
      expect(r8d2481Level(bad)).toBe(0)
      expect(isR8D2481(bad)).toBe(false)
    }
  })

  it('r8d2481Ids 与表键一致', () => {
    expect(r8d2481Ids()).toEqual(Object.keys(R8D2481))
  })

  it('r8d2481Level / isR8D2481 一致', () => {
    for (const key of Object.keys(R8D2481)) expect(r8d2481Level(key)).toBe(r8d2481Of(key)!.level)
    const hit = Object.keys(R8D2481).find((k) => r8d2481Level(k) >= 1)!
    expect(isR8D2481(hit)).toBe(true)
    expect(isR8D2481('nope')).toBe(false)
  })

  it('r8d2481Line 含文字', () => {
    const key = Object.keys(R8D2481)[0]
    expect(r8d2481Line(key)).toContain(r8d2481Of(key)!.text)
  })
})
