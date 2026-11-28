import { describe, it, expect } from 'vitest'
import { R8D0491, r8d0491Of, r8d0491Line, r8d0491Level, isR8D0491, r8d0491Ids } from '../shared/social/npcR8d0491'

describe('NPC 负责气', () => {
  it('每人都有负责气记录', () => {
    for (const key of Object.keys(R8D0491)) {
      const v = r8d0491Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0491Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0491)[0]
    const v = r8d0491Of(key)!
    v.text = '污染'
    expect(r8d0491Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0491Of(bad)).toBeNull()
      expect(r8d0491Line(bad)).toBe('')
      expect(r8d0491Level(bad)).toBe(0)
      expect(isR8D0491(bad)).toBe(false)
    }
  })

  it('r8d0491Ids 与表键一致', () => {
    expect(r8d0491Ids()).toEqual(Object.keys(R8D0491))
  })

  it('r8d0491Level / isR8D0491 一致', () => {
    for (const key of Object.keys(R8D0491)) expect(r8d0491Level(key)).toBe(r8d0491Of(key)!.level)
    const hit = Object.keys(R8D0491).find((k) => r8d0491Level(k) >= 1)!
    expect(isR8D0491(hit)).toBe(true)
    expect(isR8D0491('nope')).toBe(false)
  })

  it('r8d0491Line 含文字', () => {
    const key = Object.keys(R8D0491)[0]
    expect(r8d0491Line(key)).toContain(r8d0491Of(key)!.text)
  })
})
