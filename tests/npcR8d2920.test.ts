import { describe, it, expect } from 'vitest'
import { R8D2920, r8d2920Of, r8d2920Line, r8d2920Level, isR8D2920, r8d2920Ids } from '../shared/social/npcR8d2920'

describe('NPC 刻苦穆', () => {
  it('每人都有刻苦穆记录', () => {
    for (const key of Object.keys(R8D2920)) {
      const v = r8d2920Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2920Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2920)[0]
    const v = r8d2920Of(key)!
    v.text = '污染'
    expect(r8d2920Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2920Of(bad)).toBeNull()
      expect(r8d2920Line(bad)).toBe('')
      expect(r8d2920Level(bad)).toBe(0)
      expect(isR8D2920(bad)).toBe(false)
    }
  })

  it('r8d2920Ids 与表键一致', () => {
    expect(r8d2920Ids()).toEqual(Object.keys(R8D2920))
  })

  it('r8d2920Level / isR8D2920 一致', () => {
    for (const key of Object.keys(R8D2920)) expect(r8d2920Level(key)).toBe(r8d2920Of(key)!.level)
    const hit = Object.keys(R8D2920).find((k) => r8d2920Level(k) >= 5)!
    expect(isR8D2920(hit)).toBe(true)
    expect(isR8D2920('nope')).toBe(false)
  })

  it('r8d2920Line 含文字', () => {
    const key = Object.keys(R8D2920)[0]
    expect(r8d2920Line(key)).toContain(r8d2920Of(key)!.text)
  })
})
