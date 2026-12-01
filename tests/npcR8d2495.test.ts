import { describe, it, expect } from 'vitest'
import { R8D2495, r8d2495Of, r8d2495Line, r8d2495Level, isR8D2495, r8d2495Ids } from '../shared/social/npcR8d2495'

describe('NPC 大方魄', () => {
  it('每人都有大方魄记录', () => {
    for (const key of Object.keys(R8D2495)) {
      const v = r8d2495Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2495Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2495)[0]
    const v = r8d2495Of(key)!
    v.text = '污染'
    expect(r8d2495Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2495Of(bad)).toBeNull()
      expect(r8d2495Line(bad)).toBe('')
      expect(r8d2495Level(bad)).toBe(0)
      expect(isR8D2495(bad)).toBe(false)
    }
  })

  it('r8d2495Ids 与表键一致', () => {
    expect(r8d2495Ids()).toEqual(Object.keys(R8D2495))
  })

  it('r8d2495Level / isR8D2495 一致', () => {
    for (const key of Object.keys(R8D2495)) expect(r8d2495Level(key)).toBe(r8d2495Of(key)!.level)
    const hit = Object.keys(R8D2495).find((k) => r8d2495Level(k) >= 5)!
    expect(isR8D2495(hit)).toBe(true)
    expect(isR8D2495('nope')).toBe(false)
  })

  it('r8d2495Line 含文字', () => {
    const key = Object.keys(R8D2495)[0]
    expect(r8d2495Line(key)).toContain(r8d2495Of(key)!.text)
  })
})
