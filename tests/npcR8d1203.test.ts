import { describe, it, expect } from 'vitest'
import { R8D1203, r8d1203Of, r8d1203Line, r8d1203Level, isR8D1203, r8d1203Ids } from '../shared/social/npcR8d1203'

describe('NPC 机敏意', () => {
  it('每人都有机敏意记录', () => {
    for (const key of Object.keys(R8D1203)) {
      const v = r8d1203Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1203Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1203)[0]
    const v = r8d1203Of(key)!
    v.text = '污染'
    expect(r8d1203Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1203Of(bad)).toBeNull()
      expect(r8d1203Line(bad)).toBe('')
      expect(r8d1203Level(bad)).toBe(0)
      expect(isR8D1203(bad)).toBe(false)
    }
  })

  it('r8d1203Ids 与表键一致', () => {
    expect(r8d1203Ids()).toEqual(Object.keys(R8D1203))
  })

  it('r8d1203Level / isR8D1203 一致', () => {
    for (const key of Object.keys(R8D1203)) expect(r8d1203Level(key)).toBe(r8d1203Of(key)!.level)
    const hit = Object.keys(R8D1203).find((k) => r8d1203Level(k) >= 3)!
    expect(isR8D1203(hit)).toBe(true)
    expect(isR8D1203('nope')).toBe(false)
  })

  it('r8d1203Line 含文字', () => {
    const key = Object.keys(R8D1203)[0]
    expect(r8d1203Line(key)).toContain(r8d1203Of(key)!.text)
  })
})
