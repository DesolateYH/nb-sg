import { describe, it, expect } from 'vitest'
import { R8D2867, r8d2867Of, r8d2867Line, r8d2867Level, isR8D2867, r8d2867Ids } from '../shared/social/npcR8d2867'

describe('NPC 自立肃', () => {
  it('每人都有自立肃记录', () => {
    for (const key of Object.keys(R8D2867)) {
      const v = r8d2867Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2867Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2867)[0]
    const v = r8d2867Of(key)!
    v.text = '污染'
    expect(r8d2867Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2867Of(bad)).toBeNull()
      expect(r8d2867Line(bad)).toBe('')
      expect(r8d2867Level(bad)).toBe(0)
      expect(isR8D2867(bad)).toBe(false)
    }
  })

  it('r8d2867Ids 与表键一致', () => {
    expect(r8d2867Ids()).toEqual(Object.keys(R8D2867))
  })

  it('r8d2867Level / isR8D2867 一致', () => {
    for (const key of Object.keys(R8D2867)) expect(r8d2867Level(key)).toBe(r8d2867Of(key)!.level)
    const hit = Object.keys(R8D2867).find((k) => r8d2867Level(k) >= 2)!
    expect(isR8D2867(hit)).toBe(true)
    expect(isR8D2867('nope')).toBe(false)
  })

  it('r8d2867Line 含文字', () => {
    const key = Object.keys(R8D2867)[0]
    expect(r8d2867Line(key)).toContain(r8d2867Of(key)!.text)
  })
})
