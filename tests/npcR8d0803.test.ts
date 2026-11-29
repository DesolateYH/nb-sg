import { describe, it, expect } from 'vitest'
import { R8D0803, r8d0803Of, r8d0803Line, r8d0803Level, isR8D0803, r8d0803Ids } from '../shared/social/npcR8d0803'

describe('NPC 机敏胆', () => {
  it('每人都有机敏胆记录', () => {
    for (const key of Object.keys(R8D0803)) {
      const v = r8d0803Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0803Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0803)[0]
    const v = r8d0803Of(key)!
    v.text = '污染'
    expect(r8d0803Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0803Of(bad)).toBeNull()
      expect(r8d0803Line(bad)).toBe('')
      expect(r8d0803Level(bad)).toBe(0)
      expect(isR8D0803(bad)).toBe(false)
    }
  })

  it('r8d0803Ids 与表键一致', () => {
    expect(r8d0803Ids()).toEqual(Object.keys(R8D0803))
  })

  it('r8d0803Level / isR8D0803 一致', () => {
    for (const key of Object.keys(R8D0803)) expect(r8d0803Level(key)).toBe(r8d0803Of(key)!.level)
    const hit = Object.keys(R8D0803).find((k) => r8d0803Level(k) >= 3)!
    expect(isR8D0803(hit)).toBe(true)
    expect(isR8D0803('nope')).toBe(false)
  })

  it('r8d0803Line 含文字', () => {
    const key = Object.keys(R8D0803)[0]
    expect(r8d0803Line(key)).toContain(r8d0803Of(key)!.text)
  })
})
