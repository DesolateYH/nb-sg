import { describe, it, expect } from 'vitest'
import { R8D0920, r8d0920Of, r8d0920Line, r8d0920Level, isR8D0920, r8d0920Ids } from '../shared/social/npcR8d0920'

describe('NPC 刻苦锋', () => {
  it('每人都有刻苦锋记录', () => {
    for (const key of Object.keys(R8D0920)) {
      const v = r8d0920Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0920Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0920)[0]
    const v = r8d0920Of(key)!
    v.text = '污染'
    expect(r8d0920Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0920Of(bad)).toBeNull()
      expect(r8d0920Line(bad)).toBe('')
      expect(r8d0920Level(bad)).toBe(0)
      expect(isR8D0920(bad)).toBe(false)
    }
  })

  it('r8d0920Ids 与表键一致', () => {
    expect(r8d0920Ids()).toEqual(Object.keys(R8D0920))
  })

  it('r8d0920Level / isR8D0920 一致', () => {
    for (const key of Object.keys(R8D0920)) expect(r8d0920Level(key)).toBe(r8d0920Of(key)!.level)
    const hit = Object.keys(R8D0920).find((k) => r8d0920Level(k) >= 5)!
    expect(isR8D0920(hit)).toBe(true)
    expect(isR8D0920('nope')).toBe(false)
  })

  it('r8d0920Line 含文字', () => {
    const key = Object.keys(R8D0920)[0]
    expect(r8d0920Line(key)).toContain(r8d0920Of(key)!.text)
  })
})
