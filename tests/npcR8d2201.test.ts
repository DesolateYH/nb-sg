import { describe, it, expect } from 'vitest'
import { R8D2201, r8d2201Of, r8d2201Line, r8d2201Level, isR8D2201, r8d2201Ids } from '../shared/social/npcR8d2201'

describe('NPC 聪慧态', () => {
  it('每人都有聪慧态记录', () => {
    for (const key of Object.keys(R8D2201)) {
      const v = r8d2201Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2201Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2201)[0]
    const v = r8d2201Of(key)!
    v.text = '污染'
    expect(r8d2201Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2201Of(bad)).toBeNull()
      expect(r8d2201Line(bad)).toBe('')
      expect(r8d2201Level(bad)).toBe(0)
      expect(isR8D2201(bad)).toBe(false)
    }
  })

  it('r8d2201Ids 与表键一致', () => {
    expect(r8d2201Ids()).toEqual(Object.keys(R8D2201))
  })

  it('r8d2201Level / isR8D2201 一致', () => {
    for (const key of Object.keys(R8D2201)) expect(r8d2201Level(key)).toBe(r8d2201Of(key)!.level)
    const hit = Object.keys(R8D2201).find((k) => r8d2201Level(k) >= 1)!
    expect(isR8D2201(hit)).toBe(true)
    expect(isR8D2201('nope')).toBe(false)
  })

  it('r8d2201Line 含文字', () => {
    const key = Object.keys(R8D2201)[0]
    expect(r8d2201Line(key)).toContain(r8d2201Of(key)!.text)
  })
})
