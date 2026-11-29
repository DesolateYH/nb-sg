import { describe, it, expect } from 'vitest'
import { R8D0730, r8d0730Of, r8d0730Line, r8d0730Level, isR8D0730, r8d0730Ids } from '../shared/social/npcR8d0730'

describe('NPC 诚恳骨', () => {
  it('每人都有诚恳骨记录', () => {
    for (const key of Object.keys(R8D0730)) {
      const v = r8d0730Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0730Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0730)[0]
    const v = r8d0730Of(key)!
    v.text = '污染'
    expect(r8d0730Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0730Of(bad)).toBeNull()
      expect(r8d0730Line(bad)).toBe('')
      expect(r8d0730Level(bad)).toBe(0)
      expect(isR8D0730(bad)).toBe(false)
    }
  })

  it('r8d0730Ids 与表键一致', () => {
    expect(r8d0730Ids()).toEqual(Object.keys(R8D0730))
  })

  it('r8d0730Level / isR8D0730 一致', () => {
    for (const key of Object.keys(R8D0730)) expect(r8d0730Level(key)).toBe(r8d0730Of(key)!.level)
    const hit = Object.keys(R8D0730).find((k) => r8d0730Level(k) >= 5)!
    expect(isR8D0730(hit)).toBe(true)
    expect(isR8D0730('nope')).toBe(false)
  })

  it('r8d0730Line 含文字', () => {
    const key = Object.keys(R8D0730)[0]
    expect(r8d0730Line(key)).toContain(r8d0730Of(key)!.text)
  })
})
