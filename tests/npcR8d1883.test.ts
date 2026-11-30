import { describe, it, expect } from 'vitest'
import { R8D1883, r8d1883Of, r8d1883Line, r8d1883Level, isR8D1883, r8d1883Ids } from '../shared/social/npcR8d1883'

describe('NPC 勤俭格', () => {
  it('每人都有勤俭格记录', () => {
    for (const key of Object.keys(R8D1883)) {
      const v = r8d1883Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1883Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1883)[0]
    const v = r8d1883Of(key)!
    v.text = '污染'
    expect(r8d1883Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1883Of(bad)).toBeNull()
      expect(r8d1883Line(bad)).toBe('')
      expect(r8d1883Level(bad)).toBe(0)
      expect(isR8D1883(bad)).toBe(false)
    }
  })

  it('r8d1883Ids 与表键一致', () => {
    expect(r8d1883Ids()).toEqual(Object.keys(R8D1883))
  })

  it('r8d1883Level / isR8D1883 一致', () => {
    for (const key of Object.keys(R8D1883)) expect(r8d1883Level(key)).toBe(r8d1883Of(key)!.level)
    const hit = Object.keys(R8D1883).find((k) => r8d1883Level(k) >= 3)!
    expect(isR8D1883(hit)).toBe(true)
    expect(isR8D1883('nope')).toBe(false)
  })

  it('r8d1883Line 含文字', () => {
    const key = Object.keys(R8D1883)[0]
    expect(r8d1883Line(key)).toContain(r8d1883Of(key)!.text)
  })
})
