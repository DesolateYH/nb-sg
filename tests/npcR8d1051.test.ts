import { describe, it, expect } from 'vitest'
import { R8D1051, r8d1051Of, r8d1051Line, r8d1051Level, isR8D1051, r8d1051Ids } from '../shared/social/npcR8d1051'

describe('NPC 正直志', () => {
  it('每人都有正直志记录', () => {
    for (const key of Object.keys(R8D1051)) {
      const v = r8d1051Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1051Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1051)[0]
    const v = r8d1051Of(key)!
    v.text = '污染'
    expect(r8d1051Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1051Of(bad)).toBeNull()
      expect(r8d1051Line(bad)).toBe('')
      expect(r8d1051Level(bad)).toBe(0)
      expect(isR8D1051(bad)).toBe(false)
    }
  })

  it('r8d1051Ids 与表键一致', () => {
    expect(r8d1051Ids()).toEqual(Object.keys(R8D1051))
  })

  it('r8d1051Level / isR8D1051 一致', () => {
    for (const key of Object.keys(R8D1051)) expect(r8d1051Level(key)).toBe(r8d1051Of(key)!.level)
    const hit = Object.keys(R8D1051).find((k) => r8d1051Level(k) >= 1)!
    expect(isR8D1051(hit)).toBe(true)
    expect(isR8D1051('nope')).toBe(false)
  })

  it('r8d1051Line 含文字', () => {
    const key = Object.keys(R8D1051)[0]
    expect(r8d1051Line(key)).toContain(r8d1051Of(key)!.text)
  })
})
