import { describe, it, expect } from 'vitest'
import { R8D0054, r8d0054Of, r8d0054Line, r8d0054Level, isR8D0054, r8d0054Ids } from '../shared/social/npcR8d0054'

describe('NPC 仗义度', () => {
  it('每人都有仗义度记录', () => {
    for (const key of Object.keys(R8D0054)) {
      const v = r8d0054Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0054Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0054)[0]
    const v = r8d0054Of(key)!
    v.text = '污染'
    expect(r8d0054Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0054Of(bad)).toBeNull()
      expect(r8d0054Line(bad)).toBe('')
      expect(r8d0054Level(bad)).toBe(0)
      expect(isR8D0054(bad)).toBe(false)
    }
  })

  it('r8d0054Ids 与表键一致', () => {
    expect(r8d0054Ids()).toEqual(Object.keys(R8D0054))
  })

  it('r8d0054Level / isR8D0054 一致', () => {
    for (const key of Object.keys(R8D0054)) expect(r8d0054Level(key)).toBe(r8d0054Of(key)!.level)
    const hit = Object.keys(R8D0054).find((k) => r8d0054Level(k) >= 4)!
    expect(isR8D0054(hit)).toBe(true)
    expect(isR8D0054('nope')).toBe(false)
  })

  it('r8d0054Line 含文字', () => {
    const key = Object.keys(R8D0054)[0]
    expect(r8d0054Line(key)).toContain(r8d0054Of(key)!.text)
  })
})
