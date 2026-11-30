import { describe, it, expect } from 'vitest'
import { R8D1518, r8d1518Of, r8d1518Line, r8d1518Level, isR8D1518, r8d1518Ids } from '../shared/social/npcR8d1518'

describe('NPC 勤勉见', () => {
  it('每人都有勤勉见记录', () => {
    for (const key of Object.keys(R8D1518)) {
      const v = r8d1518Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1518Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1518)[0]
    const v = r8d1518Of(key)!
    v.text = '污染'
    expect(r8d1518Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1518Of(bad)).toBeNull()
      expect(r8d1518Line(bad)).toBe('')
      expect(r8d1518Level(bad)).toBe(0)
      expect(isR8D1518(bad)).toBe(false)
    }
  })

  it('r8d1518Ids 与表键一致', () => {
    expect(r8d1518Ids()).toEqual(Object.keys(R8D1518))
  })

  it('r8d1518Level / isR8D1518 一致', () => {
    for (const key of Object.keys(R8D1518)) expect(r8d1518Level(key)).toBe(r8d1518Of(key)!.level)
    const hit = Object.keys(R8D1518).find((k) => r8d1518Level(k) >= 3)!
    expect(isR8D1518(hit)).toBe(true)
    expect(isR8D1518('nope')).toBe(false)
  })

  it('r8d1518Line 含文字', () => {
    const key = Object.keys(R8D1518)[0]
    expect(r8d1518Line(key)).toContain(r8d1518Of(key)!.text)
  })
})
