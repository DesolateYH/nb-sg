import { describe, it, expect } from 'vitest'
import { R8D1867, r8d1867Of, r8d1867Line, r8d1867Level, isR8D1867, r8d1867Ids } from '../shared/social/npcR8d1867'

describe('NPC 自立格', () => {
  it('每人都有自立格记录', () => {
    for (const key of Object.keys(R8D1867)) {
      const v = r8d1867Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1867Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1867)[0]
    const v = r8d1867Of(key)!
    v.text = '污染'
    expect(r8d1867Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1867Of(bad)).toBeNull()
      expect(r8d1867Line(bad)).toBe('')
      expect(r8d1867Level(bad)).toBe(0)
      expect(isR8D1867(bad)).toBe(false)
    }
  })

  it('r8d1867Ids 与表键一致', () => {
    expect(r8d1867Ids()).toEqual(Object.keys(R8D1867))
  })

  it('r8d1867Level / isR8D1867 一致', () => {
    for (const key of Object.keys(R8D1867)) expect(r8d1867Level(key)).toBe(r8d1867Of(key)!.level)
    const hit = Object.keys(R8D1867).find((k) => r8d1867Level(k) >= 2)!
    expect(isR8D1867(hit)).toBe(true)
    expect(isR8D1867('nope')).toBe(false)
  })

  it('r8d1867Line 含文字', () => {
    const key = Object.keys(R8D1867)[0]
    expect(r8d1867Line(key)).toContain(r8d1867Of(key)!.text)
  })
})
