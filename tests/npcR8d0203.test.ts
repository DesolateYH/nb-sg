import { describe, it, expect } from 'vitest'
import { R8D0203, r8d0203Of, r8d0203Line, r8d0203Level, isR8D0203, r8d0203Ids } from '../shared/social/npcR8d0203'

describe('NPC 机敏性', () => {
  it('每人都有机敏性记录', () => {
    for (const key of Object.keys(R8D0203)) {
      const v = r8d0203Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0203Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0203)[0]
    const v = r8d0203Of(key)!
    v.text = '污染'
    expect(r8d0203Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0203Of(bad)).toBeNull()
      expect(r8d0203Line(bad)).toBe('')
      expect(r8d0203Level(bad)).toBe(0)
      expect(isR8D0203(bad)).toBe(false)
    }
  })

  it('r8d0203Ids 与表键一致', () => {
    expect(r8d0203Ids()).toEqual(Object.keys(R8D0203))
  })

  it('r8d0203Level / isR8D0203 一致', () => {
    for (const key of Object.keys(R8D0203)) expect(r8d0203Level(key)).toBe(r8d0203Of(key)!.level)
    const hit = Object.keys(R8D0203).find((k) => r8d0203Level(k) >= 3)!
    expect(isR8D0203(hit)).toBe(true)
    expect(isR8D0203('nope')).toBe(false)
  })

  it('r8d0203Line 含文字', () => {
    const key = Object.keys(R8D0203)[0]
    expect(r8d0203Line(key)).toContain(r8d0203Of(key)!.text)
  })
})
