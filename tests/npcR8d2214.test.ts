import { describe, it, expect } from 'vitest'
import { R8D2214, r8d2214Of, r8d2214Line, r8d2214Level, isR8D2214, r8d2214Ids } from '../shared/social/npcR8d2214'

describe('NPC 决绝态', () => {
  it('每人都有决绝态记录', () => {
    for (const key of Object.keys(R8D2214)) {
      const v = r8d2214Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2214Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2214)[0]
    const v = r8d2214Of(key)!
    v.text = '污染'
    expect(r8d2214Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2214Of(bad)).toBeNull()
      expect(r8d2214Line(bad)).toBe('')
      expect(r8d2214Level(bad)).toBe(0)
      expect(isR8D2214(bad)).toBe(false)
    }
  })

  it('r8d2214Ids 与表键一致', () => {
    expect(r8d2214Ids()).toEqual(Object.keys(R8D2214))
  })

  it('r8d2214Level / isR8D2214 一致', () => {
    for (const key of Object.keys(R8D2214)) expect(r8d2214Level(key)).toBe(r8d2214Of(key)!.level)
    const hit = Object.keys(R8D2214).find((k) => r8d2214Level(k) >= 4)!
    expect(isR8D2214(hit)).toBe(true)
    expect(isR8D2214('nope')).toBe(false)
  })

  it('r8d2214Line 含文字', () => {
    const key = Object.keys(R8D2214)[0]
    expect(r8d2214Line(key)).toContain(r8d2214Of(key)!.text)
  })
})
