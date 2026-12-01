import { describe, it, expect } from 'vitest'
import { R8D2518, r8d2518Of, r8d2518Line, r8d2518Level, isR8D2518, r8d2518Ids } from '../shared/social/npcR8d2518'

describe('NPC 勤勉锐', () => {
  it('每人都有勤勉锐记录', () => {
    for (const key of Object.keys(R8D2518)) {
      const v = r8d2518Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2518Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2518)[0]
    const v = r8d2518Of(key)!
    v.text = '污染'
    expect(r8d2518Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2518Of(bad)).toBeNull()
      expect(r8d2518Line(bad)).toBe('')
      expect(r8d2518Level(bad)).toBe(0)
      expect(isR8D2518(bad)).toBe(false)
    }
  })

  it('r8d2518Ids 与表键一致', () => {
    expect(r8d2518Ids()).toEqual(Object.keys(R8D2518))
  })

  it('r8d2518Level / isR8D2518 一致', () => {
    for (const key of Object.keys(R8D2518)) expect(r8d2518Level(key)).toBe(r8d2518Of(key)!.level)
    const hit = Object.keys(R8D2518).find((k) => r8d2518Level(k) >= 3)!
    expect(isR8D2518(hit)).toBe(true)
    expect(isR8D2518('nope')).toBe(false)
  })

  it('r8d2518Line 含文字', () => {
    const key = Object.keys(R8D2518)[0]
    expect(r8d2518Line(key)).toContain(r8d2518Of(key)!.text)
  })
})
