import { describe, it, expect } from 'vitest'
import { R8D0051, r8d0051Of, r8d0051Line, r8d0051Level, isR8D0051, r8d0051Ids } from '../shared/social/npcR8d0051'

describe('NPC 正直度', () => {
  it('每人都有正直度记录', () => {
    for (const key of Object.keys(R8D0051)) {
      const v = r8d0051Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0051Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0051)[0]
    const v = r8d0051Of(key)!
    v.text = '污染'
    expect(r8d0051Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0051Of(bad)).toBeNull()
      expect(r8d0051Line(bad)).toBe('')
      expect(r8d0051Level(bad)).toBe(0)
      expect(isR8D0051(bad)).toBe(false)
    }
  })

  it('r8d0051Ids 与表键一致', () => {
    expect(r8d0051Ids()).toEqual(Object.keys(R8D0051))
  })

  it('r8d0051Level / isR8D0051 一致', () => {
    for (const key of Object.keys(R8D0051)) expect(r8d0051Level(key)).toBe(r8d0051Of(key)!.level)
    const hit = Object.keys(R8D0051).find((k) => r8d0051Level(k) >= 1)!
    expect(isR8D0051(hit)).toBe(true)
    expect(isR8D0051('nope')).toBe(false)
  })

  it('r8d0051Line 含文字', () => {
    const key = Object.keys(R8D0051)[0]
    expect(r8d0051Line(key)).toContain(r8d0051Of(key)!.text)
  })
})
