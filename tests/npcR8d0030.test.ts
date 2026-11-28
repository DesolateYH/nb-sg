import { describe, it, expect } from 'vitest'
import { R8D0030, r8d0030Of, r8d0030Line, r8d0030Level, isR8D0030, r8d0030Ids } from '../shared/social/npcR8d0030'

describe('NPC 诚恳度', () => {
  it('每人都有诚恳度记录', () => {
    for (const key of Object.keys(R8D0030)) {
      const v = r8d0030Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0030Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0030)[0]
    const v = r8d0030Of(key)!
    v.text = '污染'
    expect(r8d0030Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0030Of(bad)).toBeNull()
      expect(r8d0030Line(bad)).toBe('')
      expect(r8d0030Level(bad)).toBe(0)
      expect(isR8D0030(bad)).toBe(false)
    }
  })

  it('r8d0030Ids 与表键一致', () => {
    expect(r8d0030Ids()).toEqual(Object.keys(R8D0030))
  })

  it('r8d0030Level / isR8D0030 一致', () => {
    for (const key of Object.keys(R8D0030)) expect(r8d0030Level(key)).toBe(r8d0030Of(key)!.level)
    const hit = Object.keys(R8D0030).find((k) => r8d0030Level(k) >= 5)!
    expect(isR8D0030(hit)).toBe(true)
    expect(isR8D0030('nope')).toBe(false)
  })

  it('r8d0030Line 含文字', () => {
    const key = Object.keys(R8D0030)[0]
    expect(r8d0030Line(key)).toContain(r8d0030Of(key)!.text)
  })
})
