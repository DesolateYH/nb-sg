import { describe, it, expect } from 'vitest'
import { R8D1646, r8d1646Of, r8d1646Line, r8d1646Level, isR8D1646, r8d1646Ids } from '../shared/social/npcR8d1646'

describe('NPC 机警识', () => {
  it('每人都有机警识记录', () => {
    for (const key of Object.keys(R8D1646)) {
      const v = r8d1646Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1646Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1646)[0]
    const v = r8d1646Of(key)!
    v.text = '污染'
    expect(r8d1646Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1646Of(bad)).toBeNull()
      expect(r8d1646Line(bad)).toBe('')
      expect(r8d1646Level(bad)).toBe(0)
      expect(isR8D1646(bad)).toBe(false)
    }
  })

  it('r8d1646Ids 与表键一致', () => {
    expect(r8d1646Ids()).toEqual(Object.keys(R8D1646))
  })

  it('r8d1646Level / isR8D1646 一致', () => {
    for (const key of Object.keys(R8D1646)) expect(r8d1646Level(key)).toBe(r8d1646Of(key)!.level)
    const hit = Object.keys(R8D1646).find((k) => r8d1646Level(k) >= 1)!
    expect(isR8D1646(hit)).toBe(true)
    expect(isR8D1646('nope')).toBe(false)
  })

  it('r8d1646Line 含文字', () => {
    const key = Object.keys(R8D1646)[0]
    expect(r8d1646Line(key)).toContain(r8d1646Of(key)!.text)
  })
})
