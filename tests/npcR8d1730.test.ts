import { describe, it, expect } from 'vitest'
import { R8D1730, r8d1730Of, r8d1730Line, r8d1730Level, isR8D1730, r8d1730Ids } from '../shared/social/npcR8d1730'

describe('NPC 诚恳品', () => {
  it('每人都有诚恳品记录', () => {
    for (const key of Object.keys(R8D1730)) {
      const v = r8d1730Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1730Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1730)[0]
    const v = r8d1730Of(key)!
    v.text = '污染'
    expect(r8d1730Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1730Of(bad)).toBeNull()
      expect(r8d1730Line(bad)).toBe('')
      expect(r8d1730Level(bad)).toBe(0)
      expect(isR8D1730(bad)).toBe(false)
    }
  })

  it('r8d1730Ids 与表键一致', () => {
    expect(r8d1730Ids()).toEqual(Object.keys(R8D1730))
  })

  it('r8d1730Level / isR8D1730 一致', () => {
    for (const key of Object.keys(R8D1730)) expect(r8d1730Level(key)).toBe(r8d1730Of(key)!.level)
    const hit = Object.keys(R8D1730).find((k) => r8d1730Level(k) >= 5)!
    expect(isR8D1730(hit)).toBe(true)
    expect(isR8D1730('nope')).toBe(false)
  })

  it('r8d1730Line 含文字', () => {
    const key = Object.keys(R8D1730)[0]
    expect(r8d1730Line(key)).toContain(r8d1730Of(key)!.text)
  })
})
