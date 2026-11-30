import { describe, it, expect } from 'vitest'
import { R8D1443, r8d1443Of, r8d1443Line, r8d1443Level, isR8D1443, r8d1443Ids } from '../shared/social/npcR8d1443'

describe('NPC 谨慎思', () => {
  it('每人都有谨慎思记录', () => {
    for (const key of Object.keys(R8D1443)) {
      const v = r8d1443Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1443Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1443)[0]
    const v = r8d1443Of(key)!
    v.text = '污染'
    expect(r8d1443Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1443Of(bad)).toBeNull()
      expect(r8d1443Line(bad)).toBe('')
      expect(r8d1443Level(bad)).toBe(0)
      expect(isR8D1443(bad)).toBe(false)
    }
  })

  it('r8d1443Ids 与表键一致', () => {
    expect(r8d1443Ids()).toEqual(Object.keys(R8D1443))
  })

  it('r8d1443Level / isR8D1443 一致', () => {
    for (const key of Object.keys(R8D1443)) expect(r8d1443Level(key)).toBe(r8d1443Of(key)!.level)
    const hit = Object.keys(R8D1443).find((k) => r8d1443Level(k) >= 3)!
    expect(isR8D1443(hit)).toBe(true)
    expect(isR8D1443('nope')).toBe(false)
  })

  it('r8d1443Line 含文字', () => {
    const key = Object.keys(R8D1443)[0]
    expect(r8d1443Line(key)).toContain(r8d1443Of(key)!.text)
  })
})
