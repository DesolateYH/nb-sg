import { describe, it, expect } from 'vitest'
import { R8D1984, r8d1984Of, r8d1984Line, r8d1984Level, isR8D1984, r8d1984Ids } from '../shared/social/npcR8d1984'

describe('NPC 朴素怀', () => {
  it('每人都有朴素怀记录', () => {
    for (const key of Object.keys(R8D1984)) {
      const v = r8d1984Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1984Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1984)[0]
    const v = r8d1984Of(key)!
    v.text = '污染'
    expect(r8d1984Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1984Of(bad)).toBeNull()
      expect(r8d1984Line(bad)).toBe('')
      expect(r8d1984Level(bad)).toBe(0)
      expect(isR8D1984(bad)).toBe(false)
    }
  })

  it('r8d1984Ids 与表键一致', () => {
    expect(r8d1984Ids()).toEqual(Object.keys(R8D1984))
  })

  it('r8d1984Level / isR8D1984 一致', () => {
    for (const key of Object.keys(R8D1984)) expect(r8d1984Level(key)).toBe(r8d1984Of(key)!.level)
    const hit = Object.keys(R8D1984).find((k) => r8d1984Level(k) >= 4)!
    expect(isR8D1984(hit)).toBe(true)
    expect(isR8D1984('nope')).toBe(false)
  })

  it('r8d1984Line 含文字', () => {
    const key = Object.keys(R8D1984)[0]
    expect(r8d1984Line(key)).toContain(r8d1984Of(key)!.text)
  })
})
