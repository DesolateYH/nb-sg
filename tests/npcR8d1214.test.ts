import { describe, it, expect } from 'vitest'
import { R8D1214, r8d1214Of, r8d1214Line, r8d1214Level, isR8D1214, r8d1214Ids } from '../shared/social/npcR8d1214'

describe('NPC 决绝意', () => {
  it('每人都有决绝意记录', () => {
    for (const key of Object.keys(R8D1214)) {
      const v = r8d1214Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1214Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1214)[0]
    const v = r8d1214Of(key)!
    v.text = '污染'
    expect(r8d1214Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1214Of(bad)).toBeNull()
      expect(r8d1214Line(bad)).toBe('')
      expect(r8d1214Level(bad)).toBe(0)
      expect(isR8D1214(bad)).toBe(false)
    }
  })

  it('r8d1214Ids 与表键一致', () => {
    expect(r8d1214Ids()).toEqual(Object.keys(R8D1214))
  })

  it('r8d1214Level / isR8D1214 一致', () => {
    for (const key of Object.keys(R8D1214)) expect(r8d1214Level(key)).toBe(r8d1214Of(key)!.level)
    const hit = Object.keys(R8D1214).find((k) => r8d1214Level(k) >= 4)!
    expect(isR8D1214(hit)).toBe(true)
    expect(isR8D1214('nope')).toBe(false)
  })

  it('r8d1214Line 含文字', () => {
    const key = Object.keys(R8D1214)[0]
    expect(r8d1214Line(key)).toContain(r8d1214Of(key)!.text)
  })
})
