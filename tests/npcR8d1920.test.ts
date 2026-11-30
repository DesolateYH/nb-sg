import { describe, it, expect } from 'vitest'
import { R8D1920, r8d1920Of, r8d1920Line, r8d1920Level, isR8D1920, r8d1920Ids } from '../shared/social/npcR8d1920'

describe('NPC 刻苦怀', () => {
  it('每人都有刻苦怀记录', () => {
    for (const key of Object.keys(R8D1920)) {
      const v = r8d1920Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1920Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1920)[0]
    const v = r8d1920Of(key)!
    v.text = '污染'
    expect(r8d1920Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1920Of(bad)).toBeNull()
      expect(r8d1920Line(bad)).toBe('')
      expect(r8d1920Level(bad)).toBe(0)
      expect(isR8D1920(bad)).toBe(false)
    }
  })

  it('r8d1920Ids 与表键一致', () => {
    expect(r8d1920Ids()).toEqual(Object.keys(R8D1920))
  })

  it('r8d1920Level / isR8D1920 一致', () => {
    for (const key of Object.keys(R8D1920)) expect(r8d1920Level(key)).toBe(r8d1920Of(key)!.level)
    const hit = Object.keys(R8D1920).find((k) => r8d1920Level(k) >= 5)!
    expect(isR8D1920(hit)).toBe(true)
    expect(isR8D1920('nope')).toBe(false)
  })

  it('r8d1920Line 含文字', () => {
    const key = Object.keys(R8D1920)[0]
    expect(r8d1920Line(key)).toContain(r8d1920Of(key)!.text)
  })
})
