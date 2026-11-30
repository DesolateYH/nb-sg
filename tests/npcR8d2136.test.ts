import { describe, it, expect } from 'vitest'
import { R8D2136, r8d2136Of, r8d2136Line, r8d2136Level, isR8D2136, r8d2136Ids } from '../shared/social/npcR8d2136'

describe('NPC 大度姿', () => {
  it('每人都有大度姿记录', () => {
    for (const key of Object.keys(R8D2136)) {
      const v = r8d2136Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2136Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2136)[0]
    const v = r8d2136Of(key)!
    v.text = '污染'
    expect(r8d2136Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2136Of(bad)).toBeNull()
      expect(r8d2136Line(bad)).toBe('')
      expect(r8d2136Level(bad)).toBe(0)
      expect(isR8D2136(bad)).toBe(false)
    }
  })

  it('r8d2136Ids 与表键一致', () => {
    expect(r8d2136Ids()).toEqual(Object.keys(R8D2136))
  })

  it('r8d2136Level / isR8D2136 一致', () => {
    for (const key of Object.keys(R8D2136)) expect(r8d2136Level(key)).toBe(r8d2136Of(key)!.level)
    const hit = Object.keys(R8D2136).find((k) => r8d2136Level(k) >= 1)!
    expect(isR8D2136(hit)).toBe(true)
    expect(isR8D2136('nope')).toBe(false)
  })

  it('r8d2136Line 含文字', () => {
    const key = Object.keys(R8D2136)[0]
    expect(r8d2136Line(key)).toContain(r8d2136Of(key)!.text)
  })
})
