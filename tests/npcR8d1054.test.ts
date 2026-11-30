import { describe, it, expect } from 'vitest'
import { R8D1054, r8d1054Of, r8d1054Line, r8d1054Level, isR8D1054, r8d1054Ids } from '../shared/social/npcR8d1054'

describe('NPC 仗义志', () => {
  it('每人都有仗义志记录', () => {
    for (const key of Object.keys(R8D1054)) {
      const v = r8d1054Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1054Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1054)[0]
    const v = r8d1054Of(key)!
    v.text = '污染'
    expect(r8d1054Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1054Of(bad)).toBeNull()
      expect(r8d1054Line(bad)).toBe('')
      expect(r8d1054Level(bad)).toBe(0)
      expect(isR8D1054(bad)).toBe(false)
    }
  })

  it('r8d1054Ids 与表键一致', () => {
    expect(r8d1054Ids()).toEqual(Object.keys(R8D1054))
  })

  it('r8d1054Level / isR8D1054 一致', () => {
    for (const key of Object.keys(R8D1054)) expect(r8d1054Level(key)).toBe(r8d1054Of(key)!.level)
    const hit = Object.keys(R8D1054).find((k) => r8d1054Level(k) >= 4)!
    expect(isR8D1054(hit)).toBe(true)
    expect(isR8D1054('nope')).toBe(false)
  })

  it('r8d1054Line 含文字', () => {
    const key = Object.keys(R8D1054)[0]
    expect(r8d1054Line(key)).toContain(r8d1054Of(key)!.text)
  })
})
