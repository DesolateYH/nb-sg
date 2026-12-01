import { describe, it, expect } from 'vitest'
import { R8D2959, r8d2959Of, r8d2959Line, r8d2959Level, isR8D2959, r8d2959Ids } from '../shared/social/npcR8d2959'

describe('NPC 纯真穆', () => {
  it('每人都有纯真穆记录', () => {
    for (const key of Object.keys(R8D2959)) {
      const v = r8d2959Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2959Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2959)[0]
    const v = r8d2959Of(key)!
    v.text = '污染'
    expect(r8d2959Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2959Of(bad)).toBeNull()
      expect(r8d2959Line(bad)).toBe('')
      expect(r8d2959Level(bad)).toBe(0)
      expect(isR8D2959(bad)).toBe(false)
    }
  })

  it('r8d2959Ids 与表键一致', () => {
    expect(r8d2959Ids()).toEqual(Object.keys(R8D2959))
  })

  it('r8d2959Level / isR8D2959 一致', () => {
    for (const key of Object.keys(R8D2959)) expect(r8d2959Level(key)).toBe(r8d2959Of(key)!.level)
    const hit = Object.keys(R8D2959).find((k) => r8d2959Level(k) >= 4)!
    expect(isR8D2959(hit)).toBe(true)
    expect(isR8D2959('nope')).toBe(false)
  })

  it('r8d2959Line 含文字', () => {
    const key = Object.keys(R8D2959)[0]
    expect(r8d2959Line(key)).toContain(r8d2959Of(key)!.text)
  })
})
