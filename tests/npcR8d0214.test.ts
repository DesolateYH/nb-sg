import { describe, it, expect } from 'vitest'
import { R8D0214, r8d0214Of, r8d0214Line, r8d0214Level, isR8D0214, r8d0214Ids } from '../shared/social/npcR8d0214'

describe('NPC 决绝性', () => {
  it('每人都有决绝性记录', () => {
    for (const key of Object.keys(R8D0214)) {
      const v = r8d0214Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0214Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0214)[0]
    const v = r8d0214Of(key)!
    v.text = '污染'
    expect(r8d0214Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0214Of(bad)).toBeNull()
      expect(r8d0214Line(bad)).toBe('')
      expect(r8d0214Level(bad)).toBe(0)
      expect(isR8D0214(bad)).toBe(false)
    }
  })

  it('r8d0214Ids 与表键一致', () => {
    expect(r8d0214Ids()).toEqual(Object.keys(R8D0214))
  })

  it('r8d0214Level / isR8D0214 一致', () => {
    for (const key of Object.keys(R8D0214)) expect(r8d0214Level(key)).toBe(r8d0214Of(key)!.level)
    const hit = Object.keys(R8D0214).find((k) => r8d0214Level(k) >= 4)!
    expect(isR8D0214(hit)).toBe(true)
    expect(isR8D0214('nope')).toBe(false)
  })

  it('r8d0214Line 含文字', () => {
    const key = Object.keys(R8D0214)[0]
    expect(r8d0214Line(key)).toContain(r8d0214Of(key)!.text)
  })
})
