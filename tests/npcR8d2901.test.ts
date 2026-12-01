import { describe, it, expect } from 'vitest'
import { R8D2901, r8d2901Of, r8d2901Line, r8d2901Level, isR8D2901, r8d2901Ids } from '../shared/social/npcR8d2901'

describe('NPC 聪慧穆', () => {
  it('每人都有聪慧穆记录', () => {
    for (const key of Object.keys(R8D2901)) {
      const v = r8d2901Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2901Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2901)[0]
    const v = r8d2901Of(key)!
    v.text = '污染'
    expect(r8d2901Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2901Of(bad)).toBeNull()
      expect(r8d2901Line(bad)).toBe('')
      expect(r8d2901Level(bad)).toBe(0)
      expect(isR8D2901(bad)).toBe(false)
    }
  })

  it('r8d2901Ids 与表键一致', () => {
    expect(r8d2901Ids()).toEqual(Object.keys(R8D2901))
  })

  it('r8d2901Level / isR8D2901 一致', () => {
    for (const key of Object.keys(R8D2901)) expect(r8d2901Level(key)).toBe(r8d2901Of(key)!.level)
    const hit = Object.keys(R8D2901).find((k) => r8d2901Level(k) >= 1)!
    expect(isR8D2901(hit)).toBe(true)
    expect(isR8D2901('nope')).toBe(false)
  })

  it('r8d2901Line 含文字', () => {
    const key = Object.keys(R8D2901)[0]
    expect(r8d2901Line(key)).toContain(r8d2901Of(key)!.text)
  })
})
