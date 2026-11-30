import { describe, it, expect } from 'vitest'
import { R8D1139, r8d1139Of, r8d1139Line, r8d1139Level, isR8D1139, r8d1139Ids } from '../shared/social/npcR8d1139'

describe('NPC 温和情', () => {
  it('每人都有温和情记录', () => {
    for (const key of Object.keys(R8D1139)) {
      const v = r8d1139Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1139Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1139)[0]
    const v = r8d1139Of(key)!
    v.text = '污染'
    expect(r8d1139Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1139Of(bad)).toBeNull()
      expect(r8d1139Line(bad)).toBe('')
      expect(r8d1139Level(bad)).toBe(0)
      expect(isR8D1139(bad)).toBe(false)
    }
  })

  it('r8d1139Ids 与表键一致', () => {
    expect(r8d1139Ids()).toEqual(Object.keys(R8D1139))
  })

  it('r8d1139Level / isR8D1139 一致', () => {
    for (const key of Object.keys(R8D1139)) expect(r8d1139Level(key)).toBe(r8d1139Of(key)!.level)
    const hit = Object.keys(R8D1139).find((k) => r8d1139Level(k) >= 4)!
    expect(isR8D1139(hit)).toBe(true)
    expect(isR8D1139('nope')).toBe(false)
  })

  it('r8d1139Line 含文字', () => {
    const key = Object.keys(R8D1139)[0]
    expect(r8d1139Line(key)).toContain(r8d1139Of(key)!.text)
  })
})
