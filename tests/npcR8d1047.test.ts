import { describe, it, expect } from 'vitest'
import { R8D1047, r8d1047Of, r8d1047Line, r8d1047Level, isR8D1047, r8d1047Ids } from '../shared/social/npcR8d1047'

describe('NPC 精明志', () => {
  it('每人都有精明志记录', () => {
    for (const key of Object.keys(R8D1047)) {
      const v = r8d1047Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1047Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1047)[0]
    const v = r8d1047Of(key)!
    v.text = '污染'
    expect(r8d1047Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1047Of(bad)).toBeNull()
      expect(r8d1047Line(bad)).toBe('')
      expect(r8d1047Level(bad)).toBe(0)
      expect(isR8D1047(bad)).toBe(false)
    }
  })

  it('r8d1047Ids 与表键一致', () => {
    expect(r8d1047Ids()).toEqual(Object.keys(R8D1047))
  })

  it('r8d1047Level / isR8D1047 一致', () => {
    for (const key of Object.keys(R8D1047)) expect(r8d1047Level(key)).toBe(r8d1047Of(key)!.level)
    const hit = Object.keys(R8D1047).find((k) => r8d1047Level(k) >= 2)!
    expect(isR8D1047(hit)).toBe(true)
    expect(isR8D1047('nope')).toBe(false)
  })

  it('r8d1047Line 含文字', () => {
    const key = Object.keys(R8D1047)[0]
    expect(r8d1047Line(key)).toContain(r8d1047Of(key)!.text)
  })
})
