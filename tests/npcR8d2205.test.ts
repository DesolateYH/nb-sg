import { describe, it, expect } from 'vitest'
import { R8D2205, r8d2205Of, r8d2205Line, r8d2205Level, isR8D2205, r8d2205Ids } from '../shared/social/npcR8d2205'

describe('NPC 敏锐态', () => {
  it('每人都有敏锐态记录', () => {
    for (const key of Object.keys(R8D2205)) {
      const v = r8d2205Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2205Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2205)[0]
    const v = r8d2205Of(key)!
    v.text = '污染'
    expect(r8d2205Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2205Of(bad)).toBeNull()
      expect(r8d2205Line(bad)).toBe('')
      expect(r8d2205Level(bad)).toBe(0)
      expect(isR8D2205(bad)).toBe(false)
    }
  })

  it('r8d2205Ids 与表键一致', () => {
    expect(r8d2205Ids()).toEqual(Object.keys(R8D2205))
  })

  it('r8d2205Level / isR8D2205 一致', () => {
    for (const key of Object.keys(R8D2205)) expect(r8d2205Level(key)).toBe(r8d2205Of(key)!.level)
    const hit = Object.keys(R8D2205).find((k) => r8d2205Level(k) >= 5)!
    expect(isR8D2205(hit)).toBe(true)
    expect(isR8D2205('nope')).toBe(false)
  })

  it('r8d2205Line 含文字', () => {
    const key = Object.keys(R8D2205)[0]
    expect(r8d2205Line(key)).toContain(r8d2205Of(key)!.text)
  })
})
