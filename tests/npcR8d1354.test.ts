import { describe, it, expect } from 'vitest'
import { R8D1354, r8d1354Of, r8d1354Line, r8d1354Level, isR8D1354, r8d1354Ids } from '../shared/social/npcR8d1354'

describe('NPC 仗义念', () => {
  it('每人都有仗义念记录', () => {
    for (const key of Object.keys(R8D1354)) {
      const v = r8d1354Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1354Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1354)[0]
    const v = r8d1354Of(key)!
    v.text = '污染'
    expect(r8d1354Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1354Of(bad)).toBeNull()
      expect(r8d1354Line(bad)).toBe('')
      expect(r8d1354Level(bad)).toBe(0)
      expect(isR8D1354(bad)).toBe(false)
    }
  })

  it('r8d1354Ids 与表键一致', () => {
    expect(r8d1354Ids()).toEqual(Object.keys(R8D1354))
  })

  it('r8d1354Level / isR8D1354 一致', () => {
    for (const key of Object.keys(R8D1354)) expect(r8d1354Level(key)).toBe(r8d1354Of(key)!.level)
    const hit = Object.keys(R8D1354).find((k) => r8d1354Level(k) >= 4)!
    expect(isR8D1354(hit)).toBe(true)
    expect(isR8D1354('nope')).toBe(false)
  })

  it('r8d1354Line 含文字', () => {
    const key = Object.keys(R8D1354)[0]
    expect(r8d1354Line(key)).toContain(r8d1354Of(key)!.text)
  })
})
