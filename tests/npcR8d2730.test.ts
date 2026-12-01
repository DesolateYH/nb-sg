import { describe, it, expect } from 'vitest'
import { R8D2730, r8d2730Of, r8d2730Line, r8d2730Level, isR8D2730, r8d2730Ids } from '../shared/social/npcR8d2730'

describe('NPC 诚恳朗', () => {
  it('每人都有诚恳朗记录', () => {
    for (const key of Object.keys(R8D2730)) {
      const v = r8d2730Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2730Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2730)[0]
    const v = r8d2730Of(key)!
    v.text = '污染'
    expect(r8d2730Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2730Of(bad)).toBeNull()
      expect(r8d2730Line(bad)).toBe('')
      expect(r8d2730Level(bad)).toBe(0)
      expect(isR8D2730(bad)).toBe(false)
    }
  })

  it('r8d2730Ids 与表键一致', () => {
    expect(r8d2730Ids()).toEqual(Object.keys(R8D2730))
  })

  it('r8d2730Level / isR8D2730 一致', () => {
    for (const key of Object.keys(R8D2730)) expect(r8d2730Level(key)).toBe(r8d2730Of(key)!.level)
    const hit = Object.keys(R8D2730).find((k) => r8d2730Level(k) >= 5)!
    expect(isR8D2730(hit)).toBe(true)
    expect(isR8D2730('nope')).toBe(false)
  })

  it('r8d2730Line 含文字', () => {
    const key = Object.keys(R8D2730)[0]
    expect(r8d2730Line(key)).toContain(r8d2730Of(key)!.text)
  })
})
