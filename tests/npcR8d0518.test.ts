import { describe, it, expect } from 'vitest'
import { R8D0518, r8d0518Of, r8d0518Line, r8d0518Level, isR8D0518, r8d0518Ids } from '../shared/social/npcR8d0518'

describe('NPC 勤勉神', () => {
  it('每人都有勤勉神记录', () => {
    for (const key of Object.keys(R8D0518)) {
      const v = r8d0518Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0518Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0518)[0]
    const v = r8d0518Of(key)!
    v.text = '污染'
    expect(r8d0518Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0518Of(bad)).toBeNull()
      expect(r8d0518Line(bad)).toBe('')
      expect(r8d0518Level(bad)).toBe(0)
      expect(isR8D0518(bad)).toBe(false)
    }
  })

  it('r8d0518Ids 与表键一致', () => {
    expect(r8d0518Ids()).toEqual(Object.keys(R8D0518))
  })

  it('r8d0518Level / isR8D0518 一致', () => {
    for (const key of Object.keys(R8D0518)) expect(r8d0518Level(key)).toBe(r8d0518Of(key)!.level)
    const hit = Object.keys(R8D0518).find((k) => r8d0518Level(k) >= 3)!
    expect(isR8D0518(hit)).toBe(true)
    expect(isR8D0518('nope')).toBe(false)
  })

  it('r8d0518Line 含文字', () => {
    const key = Object.keys(R8D0518)[0]
    expect(r8d0518Line(key)).toContain(r8d0518Of(key)!.text)
  })
})
