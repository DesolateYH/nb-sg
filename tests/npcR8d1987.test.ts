import { describe, it, expect } from 'vitest'
import { R8D1987, r8d1987Of, r8d1987Line, r8d1987Level, isR8D1987, r8d1987Ids } from '../shared/social/npcR8d1987'

describe('NPC 廉洁怀', () => {
  it('每人都有廉洁怀记录', () => {
    for (const key of Object.keys(R8D1987)) {
      const v = r8d1987Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1987Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1987)[0]
    const v = r8d1987Of(key)!
    v.text = '污染'
    expect(r8d1987Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1987Of(bad)).toBeNull()
      expect(r8d1987Line(bad)).toBe('')
      expect(r8d1987Level(bad)).toBe(0)
      expect(isR8D1987(bad)).toBe(false)
    }
  })

  it('r8d1987Ids 与表键一致', () => {
    expect(r8d1987Ids()).toEqual(Object.keys(R8D1987))
  })

  it('r8d1987Level / isR8D1987 一致', () => {
    for (const key of Object.keys(R8D1987)) expect(r8d1987Level(key)).toBe(r8d1987Of(key)!.level)
    const hit = Object.keys(R8D1987).find((k) => r8d1987Level(k) >= 2)!
    expect(isR8D1987(hit)).toBe(true)
    expect(isR8D1987('nope')).toBe(false)
  })

  it('r8d1987Line 含文字', () => {
    const key = Object.keys(R8D1987)[0]
    expect(r8d1987Line(key)).toContain(r8d1987Of(key)!.text)
  })
})
