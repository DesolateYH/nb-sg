import { describe, it, expect } from 'vitest'
import { R8D2770, r8d2770Of, r8d2770Line, r8d2770Level, isR8D2770, r8d2770Ids } from '../shared/social/npcR8d2770'

describe('NPC 无畏朗', () => {
  it('每人都有无畏朗记录', () => {
    for (const key of Object.keys(R8D2770)) {
      const v = r8d2770Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2770Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2770)[0]
    const v = r8d2770Of(key)!
    v.text = '污染'
    expect(r8d2770Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2770Of(bad)).toBeNull()
      expect(r8d2770Line(bad)).toBe('')
      expect(r8d2770Level(bad)).toBe(0)
      expect(isR8D2770(bad)).toBe(false)
    }
  })

  it('r8d2770Ids 与表键一致', () => {
    expect(r8d2770Ids()).toEqual(Object.keys(R8D2770))
  })

  it('r8d2770Level / isR8D2770 一致', () => {
    for (const key of Object.keys(R8D2770)) expect(r8d2770Level(key)).toBe(r8d2770Of(key)!.level)
    const hit = Object.keys(R8D2770).find((k) => r8d2770Level(k) >= 5)!
    expect(isR8D2770(hit)).toBe(true)
    expect(isR8D2770('nope')).toBe(false)
  })

  it('r8d2770Line 含文字', () => {
    const key = Object.keys(R8D2770)[0]
    expect(r8d2770Line(key)).toContain(r8d2770Of(key)!.text)
  })
})
