import { describe, it, expect } from 'vitest'
import { R8D2478, r8d2478Of, r8d2478Line, r8d2478Level, isR8D2478, r8d2478Ids } from '../shared/social/npcR8d2478'

describe('NPC 真诚魄', () => {
  it('每人都有真诚魄记录', () => {
    for (const key of Object.keys(R8D2478)) {
      const v = r8d2478Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2478Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2478)[0]
    const v = r8d2478Of(key)!
    v.text = '污染'
    expect(r8d2478Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2478Of(bad)).toBeNull()
      expect(r8d2478Line(bad)).toBe('')
      expect(r8d2478Level(bad)).toBe(0)
      expect(isR8D2478(bad)).toBe(false)
    }
  })

  it('r8d2478Ids 与表键一致', () => {
    expect(r8d2478Ids()).toEqual(Object.keys(R8D2478))
  })

  it('r8d2478Level / isR8D2478 一致', () => {
    for (const key of Object.keys(R8D2478)) expect(r8d2478Level(key)).toBe(r8d2478Of(key)!.level)
    const hit = Object.keys(R8D2478).find((k) => r8d2478Level(k) >= 3)!
    expect(isR8D2478(hit)).toBe(true)
    expect(isR8D2478('nope')).toBe(false)
  })

  it('r8d2478Line 含文字', () => {
    const key = Object.keys(R8D2478)[0]
    expect(r8d2478Line(key)).toContain(r8d2478Of(key)!.text)
  })
})
