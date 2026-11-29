import { describe, it, expect } from 'vitest'
import { R8D0984, r8d0984Of, r8d0984Line, r8d0984Level, isR8D0984, r8d0984Ids } from '../shared/social/npcR8d0984'

describe('NPC 朴素锋', () => {
  it('每人都有朴素锋记录', () => {
    for (const key of Object.keys(R8D0984)) {
      const v = r8d0984Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0984Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0984)[0]
    const v = r8d0984Of(key)!
    v.text = '污染'
    expect(r8d0984Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0984Of(bad)).toBeNull()
      expect(r8d0984Line(bad)).toBe('')
      expect(r8d0984Level(bad)).toBe(0)
      expect(isR8D0984(bad)).toBe(false)
    }
  })

  it('r8d0984Ids 与表键一致', () => {
    expect(r8d0984Ids()).toEqual(Object.keys(R8D0984))
  })

  it('r8d0984Level / isR8D0984 一致', () => {
    for (const key of Object.keys(R8D0984)) expect(r8d0984Level(key)).toBe(r8d0984Of(key)!.level)
    const hit = Object.keys(R8D0984).find((k) => r8d0984Level(k) >= 4)!
    expect(isR8D0984(hit)).toBe(true)
    expect(isR8D0984('nope')).toBe(false)
  })

  it('r8d0984Line 含文字', () => {
    const key = Object.keys(R8D0984)[0]
    expect(r8d0984Line(key)).toContain(r8d0984Of(key)!.text)
  })
})
