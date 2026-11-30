import { describe, it, expect } from 'vitest'
import { R8D1276, r8d1276Of, r8d1276Line, r8d1276Level, isR8D1276, r8d1276Ids } from '../shared/social/npcR8d1276'

describe('NPC 直率意', () => {
  it('每人都有直率意记录', () => {
    for (const key of Object.keys(R8D1276)) {
      const v = r8d1276Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1276Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1276)[0]
    const v = r8d1276Of(key)!
    v.text = '污染'
    expect(r8d1276Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1276Of(bad)).toBeNull()
      expect(r8d1276Line(bad)).toBe('')
      expect(r8d1276Level(bad)).toBe(0)
      expect(isR8D1276(bad)).toBe(false)
    }
  })

  it('r8d1276Ids 与表键一致', () => {
    expect(r8d1276Ids()).toEqual(Object.keys(R8D1276))
  })

  it('r8d1276Level / isR8D1276 一致', () => {
    for (const key of Object.keys(R8D1276)) expect(r8d1276Level(key)).toBe(r8d1276Of(key)!.level)
    const hit = Object.keys(R8D1276).find((k) => r8d1276Level(k) >= 1)!
    expect(isR8D1276(hit)).toBe(true)
    expect(isR8D1276('nope')).toBe(false)
  })

  it('r8d1276Line 含文字', () => {
    const key = Object.keys(R8D1276)[0]
    expect(r8d1276Line(key)).toContain(r8d1276Of(key)!.text)
  })
})
