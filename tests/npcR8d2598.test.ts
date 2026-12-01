import { describe, it, expect } from 'vitest'
import { R8D2598, r8d2598Of, r8d2598Line, r8d2598Level, isR8D2598, r8d2598Ids } from '../shared/social/npcR8d2598'

describe('NPC 毅力锐', () => {
  it('每人都有毅力锐记录', () => {
    for (const key of Object.keys(R8D2598)) {
      const v = r8d2598Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2598Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2598)[0]
    const v = r8d2598Of(key)!
    v.text = '污染'
    expect(r8d2598Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2598Of(bad)).toBeNull()
      expect(r8d2598Line(bad)).toBe('')
      expect(r8d2598Level(bad)).toBe(0)
      expect(isR8D2598(bad)).toBe(false)
    }
  })

  it('r8d2598Ids 与表键一致', () => {
    expect(r8d2598Ids()).toEqual(Object.keys(R8D2598))
  })

  it('r8d2598Level / isR8D2598 一致', () => {
    for (const key of Object.keys(R8D2598)) expect(r8d2598Level(key)).toBe(r8d2598Of(key)!.level)
    const hit = Object.keys(R8D2598).find((k) => r8d2598Level(k) >= 3)!
    expect(isR8D2598(hit)).toBe(true)
    expect(isR8D2598('nope')).toBe(false)
  })

  it('r8d2598Line 含文字', () => {
    const key = Object.keys(R8D2598)[0]
    expect(r8d2598Line(key)).toContain(r8d2598Of(key)!.text)
  })
})
