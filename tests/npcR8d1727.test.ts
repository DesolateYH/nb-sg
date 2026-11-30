import { describe, it, expect } from 'vitest'
import { R8D1727, r8d1727Of, r8d1727Line, r8d1727Level, isR8D1727, r8d1727Ids } from '../shared/social/npcR8d1727'

describe('NPC 稳重品', () => {
  it('每人都有稳重品记录', () => {
    for (const key of Object.keys(R8D1727)) {
      const v = r8d1727Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1727Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1727)[0]
    const v = r8d1727Of(key)!
    v.text = '污染'
    expect(r8d1727Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1727Of(bad)).toBeNull()
      expect(r8d1727Line(bad)).toBe('')
      expect(r8d1727Level(bad)).toBe(0)
      expect(isR8D1727(bad)).toBe(false)
    }
  })

  it('r8d1727Ids 与表键一致', () => {
    expect(r8d1727Ids()).toEqual(Object.keys(R8D1727))
  })

  it('r8d1727Level / isR8D1727 一致', () => {
    for (const key of Object.keys(R8D1727)) expect(r8d1727Level(key)).toBe(r8d1727Of(key)!.level)
    const hit = Object.keys(R8D1727).find((k) => r8d1727Level(k) >= 2)!
    expect(isR8D1727(hit)).toBe(true)
    expect(isR8D1727('nope')).toBe(false)
  })

  it('r8d1727Line 含文字', () => {
    const key = Object.keys(R8D1727)[0]
    expect(r8d1727Line(key)).toContain(r8d1727Of(key)!.text)
  })
})
