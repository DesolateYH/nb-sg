import { describe, it, expect } from 'vitest'
import { R8D2825, r8d2825Of, r8d2825Line, r8d2825Level, isR8D2825, r8d2825Ids } from '../shared/social/npcR8d2825'

describe('NPC 耐心肃', () => {
  it('每人都有耐心肃记录', () => {
    for (const key of Object.keys(R8D2825)) {
      const v = r8d2825Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2825Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2825)[0]
    const v = r8d2825Of(key)!
    v.text = '污染'
    expect(r8d2825Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2825Of(bad)).toBeNull()
      expect(r8d2825Line(bad)).toBe('')
      expect(r8d2825Level(bad)).toBe(0)
      expect(isR8D2825(bad)).toBe(false)
    }
  })

  it('r8d2825Ids 与表键一致', () => {
    expect(r8d2825Ids()).toEqual(Object.keys(R8D2825))
  })

  it('r8d2825Level / isR8D2825 一致', () => {
    for (const key of Object.keys(R8D2825)) expect(r8d2825Level(key)).toBe(r8d2825Of(key)!.level)
    const hit = Object.keys(R8D2825).find((k) => r8d2825Level(k) >= 5)!
    expect(isR8D2825(hit)).toBe(true)
    expect(isR8D2825('nope')).toBe(false)
  })

  it('r8d2825Line 含文字', () => {
    const key = Object.keys(R8D2825)[0]
    expect(r8d2825Line(key)).toContain(r8d2825Of(key)!.text)
  })
})
