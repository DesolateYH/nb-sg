import { describe, it, expect } from 'vitest'
import { R8D2101, r8d2101Of, r8d2101Line, r8d2101Level, isR8D2101, r8d2101Ids } from '../shared/social/npcR8d2101'

describe('NPC 聪慧姿', () => {
  it('每人都有聪慧姿记录', () => {
    for (const key of Object.keys(R8D2101)) {
      const v = r8d2101Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2101Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2101)[0]
    const v = r8d2101Of(key)!
    v.text = '污染'
    expect(r8d2101Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2101Of(bad)).toBeNull()
      expect(r8d2101Line(bad)).toBe('')
      expect(r8d2101Level(bad)).toBe(0)
      expect(isR8D2101(bad)).toBe(false)
    }
  })

  it('r8d2101Ids 与表键一致', () => {
    expect(r8d2101Ids()).toEqual(Object.keys(R8D2101))
  })

  it('r8d2101Level / isR8D2101 一致', () => {
    for (const key of Object.keys(R8D2101)) expect(r8d2101Level(key)).toBe(r8d2101Of(key)!.level)
    const hit = Object.keys(R8D2101).find((k) => r8d2101Level(k) >= 1)!
    expect(isR8D2101(hit)).toBe(true)
    expect(isR8D2101('nope')).toBe(false)
  })

  it('r8d2101Line 含文字', () => {
    const key = Object.keys(R8D2101)[0]
    expect(r8d2101Line(key)).toContain(r8d2101Of(key)!.text)
  })
})
