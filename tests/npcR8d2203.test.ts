import { describe, it, expect } from 'vitest'
import { R8D2203, r8d2203Of, r8d2203Line, r8d2203Level, isR8D2203, r8d2203Ids } from '../shared/social/npcR8d2203'

describe('NPC 机敏态', () => {
  it('每人都有机敏态记录', () => {
    for (const key of Object.keys(R8D2203)) {
      const v = r8d2203Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2203Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2203)[0]
    const v = r8d2203Of(key)!
    v.text = '污染'
    expect(r8d2203Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2203Of(bad)).toBeNull()
      expect(r8d2203Line(bad)).toBe('')
      expect(r8d2203Level(bad)).toBe(0)
      expect(isR8D2203(bad)).toBe(false)
    }
  })

  it('r8d2203Ids 与表键一致', () => {
    expect(r8d2203Ids()).toEqual(Object.keys(R8D2203))
  })

  it('r8d2203Level / isR8D2203 一致', () => {
    for (const key of Object.keys(R8D2203)) expect(r8d2203Level(key)).toBe(r8d2203Of(key)!.level)
    const hit = Object.keys(R8D2203).find((k) => r8d2203Level(k) >= 3)!
    expect(isR8D2203(hit)).toBe(true)
    expect(isR8D2203('nope')).toBe(false)
  })

  it('r8d2203Line 含文字', () => {
    const key = Object.keys(R8D2203)[0]
    expect(r8d2203Line(key)).toContain(r8d2203Of(key)!.text)
  })
})
