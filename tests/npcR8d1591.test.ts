import { describe, it, expect } from 'vitest'
import { R8D1591, r8d1591Of, r8d1591Line, r8d1591Level, isR8D1591, r8d1591Ids } from '../shared/social/npcR8d1591'

describe('NPC 负责见', () => {
  it('每人都有负责见记录', () => {
    for (const key of Object.keys(R8D1591)) {
      const v = r8d1591Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1591Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1591)[0]
    const v = r8d1591Of(key)!
    v.text = '污染'
    expect(r8d1591Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1591Of(bad)).toBeNull()
      expect(r8d1591Line(bad)).toBe('')
      expect(r8d1591Level(bad)).toBe(0)
      expect(isR8D1591(bad)).toBe(false)
    }
  })

  it('r8d1591Ids 与表键一致', () => {
    expect(r8d1591Ids()).toEqual(Object.keys(R8D1591))
  })

  it('r8d1591Level / isR8D1591 一致', () => {
    for (const key of Object.keys(R8D1591)) expect(r8d1591Level(key)).toBe(r8d1591Of(key)!.level)
    const hit = Object.keys(R8D1591).find((k) => r8d1591Level(k) >= 1)!
    expect(isR8D1591(hit)).toBe(true)
    expect(isR8D1591('nope')).toBe(false)
  })

  it('r8d1591Line 含文字', () => {
    const key = Object.keys(R8D1591)[0]
    expect(r8d1591Line(key)).toContain(r8d1591Of(key)!.text)
  })
})
