import { describe, it, expect } from 'vitest'
import { R8D0370, r8d0370Of, r8d0370Line, r8d0370Level, isR8D0370, r8d0370Ids } from '../shared/social/npcR8d0370'

describe('NPC 无畏心', () => {
  it('每人都有无畏心记录', () => {
    for (const key of Object.keys(R8D0370)) {
      const v = r8d0370Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0370Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0370)[0]
    const v = r8d0370Of(key)!
    v.text = '污染'
    expect(r8d0370Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0370Of(bad)).toBeNull()
      expect(r8d0370Line(bad)).toBe('')
      expect(r8d0370Level(bad)).toBe(0)
      expect(isR8D0370(bad)).toBe(false)
    }
  })

  it('r8d0370Ids 与表键一致', () => {
    expect(r8d0370Ids()).toEqual(Object.keys(R8D0370))
  })

  it('r8d0370Level / isR8D0370 一致', () => {
    for (const key of Object.keys(R8D0370)) expect(r8d0370Level(key)).toBe(r8d0370Of(key)!.level)
    const hit = Object.keys(R8D0370).find((k) => r8d0370Level(k) >= 5)!
    expect(isR8D0370(hit)).toBe(true)
    expect(isR8D0370('nope')).toBe(false)
  })

  it('r8d0370Line 含文字', () => {
    const key = Object.keys(R8D0370)[0]
    expect(r8d0370Line(key)).toContain(r8d0370Of(key)!.text)
  })
})
