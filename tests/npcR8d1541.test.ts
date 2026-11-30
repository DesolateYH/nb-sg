import { describe, it, expect } from 'vitest'
import { R8D1541, r8d1541Of, r8d1541Line, r8d1541Level, isR8D1541, r8d1541Ids } from '../shared/social/npcR8d1541'

describe('NPC 谦逊见', () => {
  it('每人都有谦逊见记录', () => {
    for (const key of Object.keys(R8D1541)) {
      const v = r8d1541Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1541Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1541)[0]
    const v = r8d1541Of(key)!
    v.text = '污染'
    expect(r8d1541Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1541Of(bad)).toBeNull()
      expect(r8d1541Line(bad)).toBe('')
      expect(r8d1541Level(bad)).toBe(0)
      expect(isR8D1541(bad)).toBe(false)
    }
  })

  it('r8d1541Ids 与表键一致', () => {
    expect(r8d1541Ids()).toEqual(Object.keys(R8D1541))
  })

  it('r8d1541Level / isR8D1541 一致', () => {
    for (const key of Object.keys(R8D1541)) expect(r8d1541Level(key)).toBe(r8d1541Of(key)!.level)
    const hit = Object.keys(R8D1541).find((k) => r8d1541Level(k) >= 1)!
    expect(isR8D1541(hit)).toBe(true)
    expect(isR8D1541('nope')).toBe(false)
  })

  it('r8d1541Line 含文字', () => {
    const key = Object.keys(R8D1541)[0]
    expect(r8d1541Line(key)).toContain(r8d1541Of(key)!.text)
  })
})
