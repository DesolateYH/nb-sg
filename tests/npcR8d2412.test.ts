import { describe, it, expect } from 'vitest'
import { R8D2412, r8d2412Of, r8d2412Line, r8d2412Level, isR8D2412, r8d2412Ids } from '../shared/social/npcR8d2412'

describe('NPC 镇定魄', () => {
  it('每人都有镇定魄记录', () => {
    for (const key of Object.keys(R8D2412)) {
      const v = r8d2412Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2412Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2412)[0]
    const v = r8d2412Of(key)!
    v.text = '污染'
    expect(r8d2412Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2412Of(bad)).toBeNull()
      expect(r8d2412Line(bad)).toBe('')
      expect(r8d2412Level(bad)).toBe(0)
      expect(isR8D2412(bad)).toBe(false)
    }
  })

  it('r8d2412Ids 与表键一致', () => {
    expect(r8d2412Ids()).toEqual(Object.keys(R8D2412))
  })

  it('r8d2412Level / isR8D2412 一致', () => {
    for (const key of Object.keys(R8D2412)) expect(r8d2412Level(key)).toBe(r8d2412Of(key)!.level)
    const hit = Object.keys(R8D2412).find((k) => r8d2412Level(k) >= 2)!
    expect(isR8D2412(hit)).toBe(true)
    expect(isR8D2412('nope')).toBe(false)
  })

  it('r8d2412Line 含文字', () => {
    const key = Object.keys(R8D2412)[0]
    expect(r8d2412Line(key)).toContain(r8d2412Of(key)!.text)
  })
})
