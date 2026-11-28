import { describe, it, expect } from 'vitest'
import { R8D0201, r8d0201Of, r8d0201Line, r8d0201Level, isR8D0201, r8d0201Ids } from '../shared/social/npcR8d0201'

describe('NPC 聪慧性', () => {
  it('每人都有聪慧性记录', () => {
    for (const key of Object.keys(R8D0201)) {
      const v = r8d0201Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0201Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0201)[0]
    const v = r8d0201Of(key)!
    v.text = '污染'
    expect(r8d0201Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0201Of(bad)).toBeNull()
      expect(r8d0201Line(bad)).toBe('')
      expect(r8d0201Level(bad)).toBe(0)
      expect(isR8D0201(bad)).toBe(false)
    }
  })

  it('r8d0201Ids 与表键一致', () => {
    expect(r8d0201Ids()).toEqual(Object.keys(R8D0201))
  })

  it('r8d0201Level / isR8D0201 一致', () => {
    for (const key of Object.keys(R8D0201)) expect(r8d0201Level(key)).toBe(r8d0201Of(key)!.level)
    const hit = Object.keys(R8D0201).find((k) => r8d0201Level(k) >= 1)!
    expect(isR8D0201(hit)).toBe(true)
    expect(isR8D0201('nope')).toBe(false)
  })

  it('r8d0201Line 含文字', () => {
    const key = Object.keys(R8D0201)[0]
    expect(r8d0201Line(key)).toContain(r8d0201Of(key)!.text)
  })
})
