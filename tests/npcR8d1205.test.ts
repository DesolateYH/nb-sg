import { describe, it, expect } from 'vitest'
import { R8D1205, r8d1205Of, r8d1205Line, r8d1205Level, isR8D1205, r8d1205Ids } from '../shared/social/npcR8d1205'

describe('NPC 敏锐意', () => {
  it('每人都有敏锐意记录', () => {
    for (const key of Object.keys(R8D1205)) {
      const v = r8d1205Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1205Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1205)[0]
    const v = r8d1205Of(key)!
    v.text = '污染'
    expect(r8d1205Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1205Of(bad)).toBeNull()
      expect(r8d1205Line(bad)).toBe('')
      expect(r8d1205Level(bad)).toBe(0)
      expect(isR8D1205(bad)).toBe(false)
    }
  })

  it('r8d1205Ids 与表键一致', () => {
    expect(r8d1205Ids()).toEqual(Object.keys(R8D1205))
  })

  it('r8d1205Level / isR8D1205 一致', () => {
    for (const key of Object.keys(R8D1205)) expect(r8d1205Level(key)).toBe(r8d1205Of(key)!.level)
    const hit = Object.keys(R8D1205).find((k) => r8d1205Level(k) >= 5)!
    expect(isR8D1205(hit)).toBe(true)
    expect(isR8D1205('nope')).toBe(false)
  })

  it('r8d1205Line 含文字', () => {
    const key = Object.keys(R8D1205)[0]
    expect(r8d1205Line(key)).toContain(r8d1205Of(key)!.text)
  })
})
