import { describe, it, expect } from 'vitest'
import { R8D0563, r8d0563Of, r8d0563Line, r8d0563Level, isR8D0563, r8d0563Ids } from '../shared/social/npcR8d0563'

describe('NPC 风趣神', () => {
  it('每人都有风趣神记录', () => {
    for (const key of Object.keys(R8D0563)) {
      const v = r8d0563Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0563Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0563)[0]
    const v = r8d0563Of(key)!
    v.text = '污染'
    expect(r8d0563Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0563Of(bad)).toBeNull()
      expect(r8d0563Line(bad)).toBe('')
      expect(r8d0563Level(bad)).toBe(0)
      expect(isR8D0563(bad)).toBe(false)
    }
  })

  it('r8d0563Ids 与表键一致', () => {
    expect(r8d0563Ids()).toEqual(Object.keys(R8D0563))
  })

  it('r8d0563Level / isR8D0563 一致', () => {
    for (const key of Object.keys(R8D0563)) expect(r8d0563Level(key)).toBe(r8d0563Of(key)!.level)
    const hit = Object.keys(R8D0563).find((k) => r8d0563Level(k) >= 3)!
    expect(isR8D0563(hit)).toBe(true)
    expect(isR8D0563('nope')).toBe(false)
  })

  it('r8d0563Line 含文字', () => {
    const key = Object.keys(R8D0563)[0]
    expect(r8d0563Line(key)).toContain(r8d0563Of(key)!.text)
  })
})
