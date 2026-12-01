import { describe, it, expect } from 'vitest'
import { R8D2553, r8d2553Of, r8d2553Line, r8d2553Level, isR8D2553, r8d2553Ids } from '../shared/social/npcR8d2553'

describe('NPC 刚直锐', () => {
  it('每人都有刚直锐记录', () => {
    for (const key of Object.keys(R8D2553)) {
      const v = r8d2553Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2553Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2553)[0]
    const v = r8d2553Of(key)!
    v.text = '污染'
    expect(r8d2553Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2553Of(bad)).toBeNull()
      expect(r8d2553Line(bad)).toBe('')
      expect(r8d2553Level(bad)).toBe(0)
      expect(isR8D2553(bad)).toBe(false)
    }
  })

  it('r8d2553Ids 与表键一致', () => {
    expect(r8d2553Ids()).toEqual(Object.keys(R8D2553))
  })

  it('r8d2553Level / isR8D2553 一致', () => {
    for (const key of Object.keys(R8D2553)) expect(r8d2553Level(key)).toBe(r8d2553Of(key)!.level)
    const hit = Object.keys(R8D2553).find((k) => r8d2553Level(k) >= 3)!
    expect(isR8D2553(hit)).toBe(true)
    expect(isR8D2553('nope')).toBe(false)
  })

  it('r8d2553Line 含文字', () => {
    const key = Object.keys(R8D2553)[0]
    expect(r8d2553Line(key)).toContain(r8d2553Of(key)!.text)
  })
})
