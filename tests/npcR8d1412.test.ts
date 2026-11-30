import { describe, it, expect } from 'vitest'
import { R8D1412, r8d1412Of, r8d1412Line, r8d1412Level, isR8D1412, r8d1412Ids } from '../shared/social/npcR8d1412'

describe('NPC 镇定思', () => {
  it('每人都有镇定思记录', () => {
    for (const key of Object.keys(R8D1412)) {
      const v = r8d1412Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1412Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1412)[0]
    const v = r8d1412Of(key)!
    v.text = '污染'
    expect(r8d1412Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1412Of(bad)).toBeNull()
      expect(r8d1412Line(bad)).toBe('')
      expect(r8d1412Level(bad)).toBe(0)
      expect(isR8D1412(bad)).toBe(false)
    }
  })

  it('r8d1412Ids 与表键一致', () => {
    expect(r8d1412Ids()).toEqual(Object.keys(R8D1412))
  })

  it('r8d1412Level / isR8D1412 一致', () => {
    for (const key of Object.keys(R8D1412)) expect(r8d1412Level(key)).toBe(r8d1412Of(key)!.level)
    const hit = Object.keys(R8D1412).find((k) => r8d1412Level(k) >= 2)!
    expect(isR8D1412(hit)).toBe(true)
    expect(isR8D1412('nope')).toBe(false)
  })

  it('r8d1412Line 含文字', () => {
    const key = Object.keys(R8D1412)[0]
    expect(r8d1412Line(key)).toContain(r8d1412Of(key)!.text)
  })
})
