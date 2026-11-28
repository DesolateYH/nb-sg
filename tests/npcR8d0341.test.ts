import { describe, it, expect } from 'vitest'
import { R8D0341, r8d0341Of, r8d0341Line, r8d0341Level, isR8D0341, r8d0341Ids } from '../shared/social/npcR8d0341'

describe('NPC 谦逊心', () => {
  it('每人都有谦逊心记录', () => {
    for (const key of Object.keys(R8D0341)) {
      const v = r8d0341Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0341Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0341)[0]
    const v = r8d0341Of(key)!
    v.text = '污染'
    expect(r8d0341Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0341Of(bad)).toBeNull()
      expect(r8d0341Line(bad)).toBe('')
      expect(r8d0341Level(bad)).toBe(0)
      expect(isR8D0341(bad)).toBe(false)
    }
  })

  it('r8d0341Ids 与表键一致', () => {
    expect(r8d0341Ids()).toEqual(Object.keys(R8D0341))
  })

  it('r8d0341Level / isR8D0341 一致', () => {
    for (const key of Object.keys(R8D0341)) expect(r8d0341Level(key)).toBe(r8d0341Of(key)!.level)
    const hit = Object.keys(R8D0341).find((k) => r8d0341Level(k) >= 1)!
    expect(isR8D0341(hit)).toBe(true)
    expect(isR8D0341('nope')).toBe(false)
  })

  it('r8d0341Line 含文字', () => {
    const key = Object.keys(R8D0341)[0]
    expect(r8d0341Line(key)).toContain(r8d0341Of(key)!.text)
  })
})
