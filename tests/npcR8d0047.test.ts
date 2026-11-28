import { describe, it, expect } from 'vitest'
import { R8D0047, r8d0047Of, r8d0047Line, r8d0047Level, isR8D0047, r8d0047Ids } from '../shared/social/npcR8d0047'

describe('NPC 精明度', () => {
  it('每人都有精明度记录', () => {
    for (const key of Object.keys(R8D0047)) {
      const v = r8d0047Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0047Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0047)[0]
    const v = r8d0047Of(key)!
    v.text = '污染'
    expect(r8d0047Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0047Of(bad)).toBeNull()
      expect(r8d0047Line(bad)).toBe('')
      expect(r8d0047Level(bad)).toBe(0)
      expect(isR8D0047(bad)).toBe(false)
    }
  })

  it('r8d0047Ids 与表键一致', () => {
    expect(r8d0047Ids()).toEqual(Object.keys(R8D0047))
  })

  it('r8d0047Level / isR8D0047 一致', () => {
    for (const key of Object.keys(R8D0047)) expect(r8d0047Level(key)).toBe(r8d0047Of(key)!.level)
    const hit = Object.keys(R8D0047).find((k) => r8d0047Level(k) >= 2)!
    expect(isR8D0047(hit)).toBe(true)
    expect(isR8D0047('nope')).toBe(false)
  })

  it('r8d0047Line 含文字', () => {
    const key = Object.keys(R8D0047)[0]
    expect(r8d0047Line(key)).toContain(r8d0047Of(key)!.text)
  })
})
