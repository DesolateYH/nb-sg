import { describe, it, expect } from 'vitest'
import { R8D2803, r8d2803Of, r8d2803Line, r8d2803Level, isR8D2803, r8d2803Ids } from '../shared/social/npcR8d2803'

describe('NPC 机敏肃', () => {
  it('每人都有机敏肃记录', () => {
    for (const key of Object.keys(R8D2803)) {
      const v = r8d2803Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2803Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2803)[0]
    const v = r8d2803Of(key)!
    v.text = '污染'
    expect(r8d2803Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2803Of(bad)).toBeNull()
      expect(r8d2803Line(bad)).toBe('')
      expect(r8d2803Level(bad)).toBe(0)
      expect(isR8D2803(bad)).toBe(false)
    }
  })

  it('r8d2803Ids 与表键一致', () => {
    expect(r8d2803Ids()).toEqual(Object.keys(R8D2803))
  })

  it('r8d2803Level / isR8D2803 一致', () => {
    for (const key of Object.keys(R8D2803)) expect(r8d2803Level(key)).toBe(r8d2803Of(key)!.level)
    const hit = Object.keys(R8D2803).find((k) => r8d2803Level(k) >= 3)!
    expect(isR8D2803(hit)).toBe(true)
    expect(isR8D2803('nope')).toBe(false)
  })

  it('r8d2803Line 含文字', () => {
    const key = Object.keys(R8D2803)[0]
    expect(r8d2803Line(key)).toContain(r8d2803Of(key)!.text)
  })
})
