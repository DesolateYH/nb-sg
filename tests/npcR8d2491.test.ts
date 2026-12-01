import { describe, it, expect } from 'vitest'
import { R8D2491, r8d2491Of, r8d2491Line, r8d2491Level, isR8D2491, r8d2491Ids } from '../shared/social/npcR8d2491'

describe('NPC 负责魄', () => {
  it('每人都有负责魄记录', () => {
    for (const key of Object.keys(R8D2491)) {
      const v = r8d2491Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2491Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2491)[0]
    const v = r8d2491Of(key)!
    v.text = '污染'
    expect(r8d2491Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2491Of(bad)).toBeNull()
      expect(r8d2491Line(bad)).toBe('')
      expect(r8d2491Level(bad)).toBe(0)
      expect(isR8D2491(bad)).toBe(false)
    }
  })

  it('r8d2491Ids 与表键一致', () => {
    expect(r8d2491Ids()).toEqual(Object.keys(R8D2491))
  })

  it('r8d2491Level / isR8D2491 一致', () => {
    for (const key of Object.keys(R8D2491)) expect(r8d2491Level(key)).toBe(r8d2491Of(key)!.level)
    const hit = Object.keys(R8D2491).find((k) => r8d2491Level(k) >= 1)!
    expect(isR8D2491(hit)).toBe(true)
    expect(isR8D2491('nope')).toBe(false)
  })

  it('r8d2491Line 含文字', () => {
    const key = Object.keys(R8D2491)[0]
    expect(r8d2491Line(key)).toContain(r8d2491Of(key)!.text)
  })
})
