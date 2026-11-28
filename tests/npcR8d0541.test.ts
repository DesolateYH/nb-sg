import { describe, it, expect } from 'vitest'
import { R8D0541, r8d0541Of, r8d0541Line, r8d0541Level, isR8D0541, r8d0541Ids } from '../shared/social/npcR8d0541'

describe('NPC 谦逊神', () => {
  it('每人都有谦逊神记录', () => {
    for (const key of Object.keys(R8D0541)) {
      const v = r8d0541Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0541Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0541)[0]
    const v = r8d0541Of(key)!
    v.text = '污染'
    expect(r8d0541Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0541Of(bad)).toBeNull()
      expect(r8d0541Line(bad)).toBe('')
      expect(r8d0541Level(bad)).toBe(0)
      expect(isR8D0541(bad)).toBe(false)
    }
  })

  it('r8d0541Ids 与表键一致', () => {
    expect(r8d0541Ids()).toEqual(Object.keys(R8D0541))
  })

  it('r8d0541Level / isR8D0541 一致', () => {
    for (const key of Object.keys(R8D0541)) expect(r8d0541Level(key)).toBe(r8d0541Of(key)!.level)
    const hit = Object.keys(R8D0541).find((k) => r8d0541Level(k) >= 1)!
    expect(isR8D0541(hit)).toBe(true)
    expect(isR8D0541('nope')).toBe(false)
  })

  it('r8d0541Line 含文字', () => {
    const key = Object.keys(R8D0541)[0]
    expect(r8d0541Line(key)).toContain(r8d0541Of(key)!.text)
  })
})
