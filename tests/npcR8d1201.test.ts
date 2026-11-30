import { describe, it, expect } from 'vitest'
import { R8D1201, r8d1201Of, r8d1201Line, r8d1201Level, isR8D1201, r8d1201Ids } from '../shared/social/npcR8d1201'

describe('NPC 聪慧意', () => {
  it('每人都有聪慧意记录', () => {
    for (const key of Object.keys(R8D1201)) {
      const v = r8d1201Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1201Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1201)[0]
    const v = r8d1201Of(key)!
    v.text = '污染'
    expect(r8d1201Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1201Of(bad)).toBeNull()
      expect(r8d1201Line(bad)).toBe('')
      expect(r8d1201Level(bad)).toBe(0)
      expect(isR8D1201(bad)).toBe(false)
    }
  })

  it('r8d1201Ids 与表键一致', () => {
    expect(r8d1201Ids()).toEqual(Object.keys(R8D1201))
  })

  it('r8d1201Level / isR8D1201 一致', () => {
    for (const key of Object.keys(R8D1201)) expect(r8d1201Level(key)).toBe(r8d1201Of(key)!.level)
    const hit = Object.keys(R8D1201).find((k) => r8d1201Level(k) >= 1)!
    expect(isR8D1201(hit)).toBe(true)
    expect(isR8D1201('nope')).toBe(false)
  })

  it('r8d1201Line 含文字', () => {
    const key = Object.keys(R8D1201)[0]
    expect(r8d1201Line(key)).toContain(r8d1201Of(key)!.text)
  })
})
