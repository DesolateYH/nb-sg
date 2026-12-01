import { describe, it, expect } from 'vitest'
import { R8D2727, r8d2727Of, r8d2727Line, r8d2727Level, isR8D2727, r8d2727Ids } from '../shared/social/npcR8d2727'

describe('NPC 稳重朗', () => {
  it('每人都有稳重朗记录', () => {
    for (const key of Object.keys(R8D2727)) {
      const v = r8d2727Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2727Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2727)[0]
    const v = r8d2727Of(key)!
    v.text = '污染'
    expect(r8d2727Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2727Of(bad)).toBeNull()
      expect(r8d2727Line(bad)).toBe('')
      expect(r8d2727Level(bad)).toBe(0)
      expect(isR8D2727(bad)).toBe(false)
    }
  })

  it('r8d2727Ids 与表键一致', () => {
    expect(r8d2727Ids()).toEqual(Object.keys(R8D2727))
  })

  it('r8d2727Level / isR8D2727 一致', () => {
    for (const key of Object.keys(R8D2727)) expect(r8d2727Level(key)).toBe(r8d2727Of(key)!.level)
    const hit = Object.keys(R8D2727).find((k) => r8d2727Level(k) >= 2)!
    expect(isR8D2727(hit)).toBe(true)
    expect(isR8D2727('nope')).toBe(false)
  })

  it('r8d2727Line 含文字', () => {
    const key = Object.keys(R8D2727)[0]
    expect(r8d2727Line(key)).toContain(r8d2727Of(key)!.text)
  })
})
