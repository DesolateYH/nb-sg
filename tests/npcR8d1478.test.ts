import { describe, it, expect } from 'vitest'
import { R8D1478, r8d1478Of, r8d1478Line, r8d1478Level, isR8D1478, r8d1478Ids } from '../shared/social/npcR8d1478'

describe('NPC 真诚思', () => {
  it('每人都有真诚思记录', () => {
    for (const key of Object.keys(R8D1478)) {
      const v = r8d1478Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1478Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1478)[0]
    const v = r8d1478Of(key)!
    v.text = '污染'
    expect(r8d1478Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1478Of(bad)).toBeNull()
      expect(r8d1478Line(bad)).toBe('')
      expect(r8d1478Level(bad)).toBe(0)
      expect(isR8D1478(bad)).toBe(false)
    }
  })

  it('r8d1478Ids 与表键一致', () => {
    expect(r8d1478Ids()).toEqual(Object.keys(R8D1478))
  })

  it('r8d1478Level / isR8D1478 一致', () => {
    for (const key of Object.keys(R8D1478)) expect(r8d1478Level(key)).toBe(r8d1478Of(key)!.level)
    const hit = Object.keys(R8D1478).find((k) => r8d1478Level(k) >= 3)!
    expect(isR8D1478(hit)).toBe(true)
    expect(isR8D1478('nope')).toBe(false)
  })

  it('r8d1478Line 含文字', () => {
    const key = Object.keys(R8D1478)[0]
    expect(r8d1478Line(key)).toContain(r8d1478Of(key)!.text)
  })
})
