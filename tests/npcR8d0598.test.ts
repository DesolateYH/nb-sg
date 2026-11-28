import { describe, it, expect } from 'vitest'
import { R8D0598, r8d0598Of, r8d0598Line, r8d0598Level, isR8D0598, r8d0598Ids } from '../shared/social/npcR8d0598'

describe('NPC 毅力神', () => {
  it('每人都有毅力神记录', () => {
    for (const key of Object.keys(R8D0598)) {
      const v = r8d0598Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0598Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0598)[0]
    const v = r8d0598Of(key)!
    v.text = '污染'
    expect(r8d0598Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0598Of(bad)).toBeNull()
      expect(r8d0598Line(bad)).toBe('')
      expect(r8d0598Level(bad)).toBe(0)
      expect(isR8D0598(bad)).toBe(false)
    }
  })

  it('r8d0598Ids 与表键一致', () => {
    expect(r8d0598Ids()).toEqual(Object.keys(R8D0598))
  })

  it('r8d0598Level / isR8D0598 一致', () => {
    for (const key of Object.keys(R8D0598)) expect(r8d0598Level(key)).toBe(r8d0598Of(key)!.level)
    const hit = Object.keys(R8D0598).find((k) => r8d0598Level(k) >= 3)!
    expect(isR8D0598(hit)).toBe(true)
    expect(isR8D0598('nope')).toBe(false)
  })

  it('r8d0598Line 含文字', () => {
    const key = Object.keys(R8D0598)[0]
    expect(r8d0598Line(key)).toContain(r8d0598Of(key)!.text)
  })
})
