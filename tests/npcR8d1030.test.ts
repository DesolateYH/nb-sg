import { describe, it, expect } from 'vitest'
import { R8D1030, r8d1030Of, r8d1030Line, r8d1030Level, isR8D1030, r8d1030Ids } from '../shared/social/npcR8d1030'

describe('NPC 诚恳志', () => {
  it('每人都有诚恳志记录', () => {
    for (const key of Object.keys(R8D1030)) {
      const v = r8d1030Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1030Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1030)[0]
    const v = r8d1030Of(key)!
    v.text = '污染'
    expect(r8d1030Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1030Of(bad)).toBeNull()
      expect(r8d1030Line(bad)).toBe('')
      expect(r8d1030Level(bad)).toBe(0)
      expect(isR8D1030(bad)).toBe(false)
    }
  })

  it('r8d1030Ids 与表键一致', () => {
    expect(r8d1030Ids()).toEqual(Object.keys(R8D1030))
  })

  it('r8d1030Level / isR8D1030 一致', () => {
    for (const key of Object.keys(R8D1030)) expect(r8d1030Level(key)).toBe(r8d1030Of(key)!.level)
    const hit = Object.keys(R8D1030).find((k) => r8d1030Level(k) >= 5)!
    expect(isR8D1030(hit)).toBe(true)
    expect(isR8D1030('nope')).toBe(false)
  })

  it('r8d1030Line 含文字', () => {
    const key = Object.keys(R8D1030)[0]
    expect(r8d1030Line(key)).toContain(r8d1030Of(key)!.text)
  })
})
