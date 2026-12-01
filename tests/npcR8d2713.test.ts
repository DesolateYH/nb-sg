import { describe, it, expect } from 'vitest'
import { R8D2713, r8d2713Of, r8d2713Line, r8d2713Level, isR8D2713, r8d2713Ids } from '../shared/social/npcR8d2713'

describe('NPC 果断朗', () => {
  it('每人都有果断朗记录', () => {
    for (const key of Object.keys(R8D2713)) {
      const v = r8d2713Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2713Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2713)[0]
    const v = r8d2713Of(key)!
    v.text = '污染'
    expect(r8d2713Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2713Of(bad)).toBeNull()
      expect(r8d2713Line(bad)).toBe('')
      expect(r8d2713Level(bad)).toBe(0)
      expect(isR8D2713(bad)).toBe(false)
    }
  })

  it('r8d2713Ids 与表键一致', () => {
    expect(r8d2713Ids()).toEqual(Object.keys(R8D2713))
  })

  it('r8d2713Level / isR8D2713 一致', () => {
    for (const key of Object.keys(R8D2713)) expect(r8d2713Level(key)).toBe(r8d2713Of(key)!.level)
    const hit = Object.keys(R8D2713).find((k) => r8d2713Level(k) >= 3)!
    expect(isR8D2713(hit)).toBe(true)
    expect(isR8D2713('nope')).toBe(false)
  })

  it('r8d2713Line 含文字', () => {
    const key = Object.keys(R8D2713)[0]
    expect(r8d2713Line(key)).toContain(r8d2713Of(key)!.text)
  })
})
