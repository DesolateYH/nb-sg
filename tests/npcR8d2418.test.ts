import { describe, it, expect } from 'vitest'
import { R8D2418, r8d2418Of, r8d2418Line, r8d2418Level, isR8D2418, r8d2418Ids } from '../shared/social/npcR8d2418'

describe('NPC 勤勉魄', () => {
  it('每人都有勤勉魄记录', () => {
    for (const key of Object.keys(R8D2418)) {
      const v = r8d2418Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2418Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2418)[0]
    const v = r8d2418Of(key)!
    v.text = '污染'
    expect(r8d2418Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2418Of(bad)).toBeNull()
      expect(r8d2418Line(bad)).toBe('')
      expect(r8d2418Level(bad)).toBe(0)
      expect(isR8D2418(bad)).toBe(false)
    }
  })

  it('r8d2418Ids 与表键一致', () => {
    expect(r8d2418Ids()).toEqual(Object.keys(R8D2418))
  })

  it('r8d2418Level / isR8D2418 一致', () => {
    for (const key of Object.keys(R8D2418)) expect(r8d2418Level(key)).toBe(r8d2418Of(key)!.level)
    const hit = Object.keys(R8D2418).find((k) => r8d2418Level(k) >= 3)!
    expect(isR8D2418(hit)).toBe(true)
    expect(isR8D2418('nope')).toBe(false)
  })

  it('r8d2418Line 含文字', () => {
    const key = Object.keys(R8D2418)[0]
    expect(r8d2418Line(key)).toContain(r8d2418Of(key)!.text)
  })
})
