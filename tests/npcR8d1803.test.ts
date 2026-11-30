import { describe, it, expect } from 'vitest'
import { R8D1803, r8d1803Of, r8d1803Line, r8d1803Level, isR8D1803, r8d1803Ids } from '../shared/social/npcR8d1803'

describe('NPC 机敏格', () => {
  it('每人都有机敏格记录', () => {
    for (const key of Object.keys(R8D1803)) {
      const v = r8d1803Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1803Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1803)[0]
    const v = r8d1803Of(key)!
    v.text = '污染'
    expect(r8d1803Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1803Of(bad)).toBeNull()
      expect(r8d1803Line(bad)).toBe('')
      expect(r8d1803Level(bad)).toBe(0)
      expect(isR8D1803(bad)).toBe(false)
    }
  })

  it('r8d1803Ids 与表键一致', () => {
    expect(r8d1803Ids()).toEqual(Object.keys(R8D1803))
  })

  it('r8d1803Level / isR8D1803 一致', () => {
    for (const key of Object.keys(R8D1803)) expect(r8d1803Level(key)).toBe(r8d1803Of(key)!.level)
    const hit = Object.keys(R8D1803).find((k) => r8d1803Level(k) >= 3)!
    expect(isR8D1803(hit)).toBe(true)
    expect(isR8D1803('nope')).toBe(false)
  })

  it('r8d1803Line 含文字', () => {
    const key = Object.keys(R8D1803)[0]
    expect(r8d1803Line(key)).toContain(r8d1803Of(key)!.text)
  })
})
