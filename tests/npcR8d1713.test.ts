import { describe, it, expect } from 'vitest'
import { R8D1713, r8d1713Of, r8d1713Line, r8d1713Level, isR8D1713, r8d1713Ids } from '../shared/social/npcR8d1713'

describe('NPC 果断品', () => {
  it('每人都有果断品记录', () => {
    for (const key of Object.keys(R8D1713)) {
      const v = r8d1713Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1713Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1713)[0]
    const v = r8d1713Of(key)!
    v.text = '污染'
    expect(r8d1713Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1713Of(bad)).toBeNull()
      expect(r8d1713Line(bad)).toBe('')
      expect(r8d1713Level(bad)).toBe(0)
      expect(isR8D1713(bad)).toBe(false)
    }
  })

  it('r8d1713Ids 与表键一致', () => {
    expect(r8d1713Ids()).toEqual(Object.keys(R8D1713))
  })

  it('r8d1713Level / isR8D1713 一致', () => {
    for (const key of Object.keys(R8D1713)) expect(r8d1713Level(key)).toBe(r8d1713Of(key)!.level)
    const hit = Object.keys(R8D1713).find((k) => r8d1713Level(k) >= 3)!
    expect(isR8D1713(hit)).toBe(true)
    expect(isR8D1713('nope')).toBe(false)
  })

  it('r8d1713Line 含文字', () => {
    const key = Object.keys(R8D1713)[0]
    expect(r8d1713Line(key)).toContain(r8d1713Of(key)!.text)
  })
})
