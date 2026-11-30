import { describe, it, expect } from 'vitest'
import { R8D1371, r8d1371Of, r8d1371Line, r8d1371Level, isR8D1371, r8d1371Ids } from '../shared/social/npcR8d1371'

describe('NPC 大胆念', () => {
  it('每人都有大胆念记录', () => {
    for (const key of Object.keys(R8D1371)) {
      const v = r8d1371Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1371Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1371)[0]
    const v = r8d1371Of(key)!
    v.text = '污染'
    expect(r8d1371Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1371Of(bad)).toBeNull()
      expect(r8d1371Line(bad)).toBe('')
      expect(r8d1371Level(bad)).toBe(0)
      expect(isR8D1371(bad)).toBe(false)
    }
  })

  it('r8d1371Ids 与表键一致', () => {
    expect(r8d1371Ids()).toEqual(Object.keys(R8D1371))
  })

  it('r8d1371Level / isR8D1371 一致', () => {
    for (const key of Object.keys(R8D1371)) expect(r8d1371Level(key)).toBe(r8d1371Of(key)!.level)
    const hit = Object.keys(R8D1371).find((k) => r8d1371Level(k) >= 1)!
    expect(isR8D1371(hit)).toBe(true)
    expect(isR8D1371('nope')).toBe(false)
  })

  it('r8d1371Line 含文字', () => {
    const key = Object.keys(R8D1371)[0]
    expect(r8d1371Line(key)).toContain(r8d1371Of(key)!.text)
  })
})
