import { describe, it, expect } from 'vitest'
import { R8D1901, r8d1901Of, r8d1901Line, r8d1901Level, isR8D1901, r8d1901Ids } from '../shared/social/npcR8d1901'

describe('NPC 聪慧怀', () => {
  it('每人都有聪慧怀记录', () => {
    for (const key of Object.keys(R8D1901)) {
      const v = r8d1901Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1901Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1901)[0]
    const v = r8d1901Of(key)!
    v.text = '污染'
    expect(r8d1901Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1901Of(bad)).toBeNull()
      expect(r8d1901Line(bad)).toBe('')
      expect(r8d1901Level(bad)).toBe(0)
      expect(isR8D1901(bad)).toBe(false)
    }
  })

  it('r8d1901Ids 与表键一致', () => {
    expect(r8d1901Ids()).toEqual(Object.keys(R8D1901))
  })

  it('r8d1901Level / isR8D1901 一致', () => {
    for (const key of Object.keys(R8D1901)) expect(r8d1901Level(key)).toBe(r8d1901Of(key)!.level)
    const hit = Object.keys(R8D1901).find((k) => r8d1901Level(k) >= 1)!
    expect(isR8D1901(hit)).toBe(true)
    expect(isR8D1901('nope')).toBe(false)
  })

  it('r8d1901Line 含文字', () => {
    const key = Object.keys(R8D1901)[0]
    expect(r8d1901Line(key)).toContain(r8d1901Of(key)!.text)
  })
})
