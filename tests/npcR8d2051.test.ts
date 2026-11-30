import { describe, it, expect } from 'vitest'
import { R8D2051, r8d2051Of, r8d2051Line, r8d2051Level, isR8D2051, r8d2051Ids } from '../shared/social/npcR8d2051'

describe('NPC 正直风', () => {
  it('每人都有正直风记录', () => {
    for (const key of Object.keys(R8D2051)) {
      const v = r8d2051Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2051Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2051)[0]
    const v = r8d2051Of(key)!
    v.text = '污染'
    expect(r8d2051Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2051Of(bad)).toBeNull()
      expect(r8d2051Line(bad)).toBe('')
      expect(r8d2051Level(bad)).toBe(0)
      expect(isR8D2051(bad)).toBe(false)
    }
  })

  it('r8d2051Ids 与表键一致', () => {
    expect(r8d2051Ids()).toEqual(Object.keys(R8D2051))
  })

  it('r8d2051Level / isR8D2051 一致', () => {
    for (const key of Object.keys(R8D2051)) expect(r8d2051Level(key)).toBe(r8d2051Of(key)!.level)
    const hit = Object.keys(R8D2051).find((k) => r8d2051Level(k) >= 1)!
    expect(isR8D2051(hit)).toBe(true)
    expect(isR8D2051('nope')).toBe(false)
  })

  it('r8d2051Line 含文字', () => {
    const key = Object.keys(R8D2051)[0]
    expect(r8d2051Line(key)).toContain(r8d2051Of(key)!.text)
  })
})
