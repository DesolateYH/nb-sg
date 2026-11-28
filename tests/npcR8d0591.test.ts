import { describe, it, expect } from 'vitest'
import { R8D0591, r8d0591Of, r8d0591Line, r8d0591Level, isR8D0591, r8d0591Ids } from '../shared/social/npcR8d0591'

describe('NPC 负责神', () => {
  it('每人都有负责神记录', () => {
    for (const key of Object.keys(R8D0591)) {
      const v = r8d0591Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0591Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0591)[0]
    const v = r8d0591Of(key)!
    v.text = '污染'
    expect(r8d0591Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0591Of(bad)).toBeNull()
      expect(r8d0591Line(bad)).toBe('')
      expect(r8d0591Level(bad)).toBe(0)
      expect(isR8D0591(bad)).toBe(false)
    }
  })

  it('r8d0591Ids 与表键一致', () => {
    expect(r8d0591Ids()).toEqual(Object.keys(R8D0591))
  })

  it('r8d0591Level / isR8D0591 一致', () => {
    for (const key of Object.keys(R8D0591)) expect(r8d0591Level(key)).toBe(r8d0591Of(key)!.level)
    const hit = Object.keys(R8D0591).find((k) => r8d0591Level(k) >= 1)!
    expect(isR8D0591(hit)).toBe(true)
    expect(isR8D0591('nope')).toBe(false)
  })

  it('r8d0591Line 含文字', () => {
    const key = Object.keys(R8D0591)[0]
    expect(r8d0591Line(key)).toContain(r8d0591Of(key)!.text)
  })
})
