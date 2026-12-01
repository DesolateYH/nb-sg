import { describe, it, expect } from 'vitest'
import { R8D2646, r8d2646Of, r8d2646Line, r8d2646Level, isR8D2646, r8d2646Ids } from '../shared/social/npcR8d2646'

describe('NPC 机警韧', () => {
  it('每人都有机警韧记录', () => {
    for (const key of Object.keys(R8D2646)) {
      const v = r8d2646Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2646Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2646)[0]
    const v = r8d2646Of(key)!
    v.text = '污染'
    expect(r8d2646Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2646Of(bad)).toBeNull()
      expect(r8d2646Line(bad)).toBe('')
      expect(r8d2646Level(bad)).toBe(0)
      expect(isR8D2646(bad)).toBe(false)
    }
  })

  it('r8d2646Ids 与表键一致', () => {
    expect(r8d2646Ids()).toEqual(Object.keys(R8D2646))
  })

  it('r8d2646Level / isR8D2646 一致', () => {
    for (const key of Object.keys(R8D2646)) expect(r8d2646Level(key)).toBe(r8d2646Of(key)!.level)
    const hit = Object.keys(R8D2646).find((k) => r8d2646Level(k) >= 1)!
    expect(isR8D2646(hit)).toBe(true)
    expect(isR8D2646('nope')).toBe(false)
  })

  it('r8d2646Line 含文字', () => {
    const key = Object.keys(R8D2646)[0]
    expect(r8d2646Line(key)).toContain(r8d2646Of(key)!.text)
  })
})
