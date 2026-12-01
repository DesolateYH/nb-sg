import { describe, it, expect } from 'vitest'
import { R8D2403, r8d2403Of, r8d2403Line, r8d2403Level, isR8D2403, r8d2403Ids } from '../shared/social/npcR8d2403'

describe('NPC 机敏魄', () => {
  it('每人都有机敏魄记录', () => {
    for (const key of Object.keys(R8D2403)) {
      const v = r8d2403Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2403Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2403)[0]
    const v = r8d2403Of(key)!
    v.text = '污染'
    expect(r8d2403Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2403Of(bad)).toBeNull()
      expect(r8d2403Line(bad)).toBe('')
      expect(r8d2403Level(bad)).toBe(0)
      expect(isR8D2403(bad)).toBe(false)
    }
  })

  it('r8d2403Ids 与表键一致', () => {
    expect(r8d2403Ids()).toEqual(Object.keys(R8D2403))
  })

  it('r8d2403Level / isR8D2403 一致', () => {
    for (const key of Object.keys(R8D2403)) expect(r8d2403Level(key)).toBe(r8d2403Of(key)!.level)
    const hit = Object.keys(R8D2403).find((k) => r8d2403Level(k) >= 3)!
    expect(isR8D2403(hit)).toBe(true)
    expect(isR8D2403('nope')).toBe(false)
  })

  it('r8d2403Line 含文字', () => {
    const key = Object.keys(R8D2403)[0]
    expect(r8d2403Line(key)).toContain(r8d2403Of(key)!.text)
  })
})
