import { describe, it, expect } from 'vitest'
import { R8D2443, r8d2443Of, r8d2443Line, r8d2443Level, isR8D2443, r8d2443Ids } from '../shared/social/npcR8d2443'

describe('NPC 谨慎魄', () => {
  it('每人都有谨慎魄记录', () => {
    for (const key of Object.keys(R8D2443)) {
      const v = r8d2443Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2443Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2443)[0]
    const v = r8d2443Of(key)!
    v.text = '污染'
    expect(r8d2443Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2443Of(bad)).toBeNull()
      expect(r8d2443Line(bad)).toBe('')
      expect(r8d2443Level(bad)).toBe(0)
      expect(isR8D2443(bad)).toBe(false)
    }
  })

  it('r8d2443Ids 与表键一致', () => {
    expect(r8d2443Ids()).toEqual(Object.keys(R8D2443))
  })

  it('r8d2443Level / isR8D2443 一致', () => {
    for (const key of Object.keys(R8D2443)) expect(r8d2443Level(key)).toBe(r8d2443Of(key)!.level)
    const hit = Object.keys(R8D2443).find((k) => r8d2443Level(k) >= 3)!
    expect(isR8D2443(hit)).toBe(true)
    expect(isR8D2443('nope')).toBe(false)
  })

  it('r8d2443Line 含文字', () => {
    const key = Object.keys(R8D2443)[0]
    expect(r8d2443Line(key)).toContain(r8d2443Of(key)!.text)
  })
})
