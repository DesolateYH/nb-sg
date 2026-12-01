import { describe, it, expect } from 'vitest'
import { R8D2984, r8d2984Of, r8d2984Line, r8d2984Level, isR8D2984, r8d2984Ids } from '../shared/social/npcR8d2984'

describe('NPC 朴素穆', () => {
  it('每人都有朴素穆记录', () => {
    for (const key of Object.keys(R8D2984)) {
      const v = r8d2984Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2984Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2984)[0]
    const v = r8d2984Of(key)!
    v.text = '污染'
    expect(r8d2984Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2984Of(bad)).toBeNull()
      expect(r8d2984Line(bad)).toBe('')
      expect(r8d2984Level(bad)).toBe(0)
      expect(isR8D2984(bad)).toBe(false)
    }
  })

  it('r8d2984Ids 与表键一致', () => {
    expect(r8d2984Ids()).toEqual(Object.keys(R8D2984))
  })

  it('r8d2984Level / isR8D2984 一致', () => {
    for (const key of Object.keys(R8D2984)) expect(r8d2984Level(key)).toBe(r8d2984Of(key)!.level)
    const hit = Object.keys(R8D2984).find((k) => r8d2984Level(k) >= 4)!
    expect(isR8D2984(hit)).toBe(true)
    expect(isR8D2984('nope')).toBe(false)
  })

  it('r8d2984Line 含文字', () => {
    const key = Object.keys(R8D2984)[0]
    expect(r8d2984Line(key)).toContain(r8d2984Of(key)!.text)
  })
})
