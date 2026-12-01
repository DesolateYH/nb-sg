import { describe, it, expect } from 'vitest'
import { R8D2732, r8d2732Of, r8d2732Line, r8d2732Level, isR8D2732, r8d2732Ids } from '../shared/social/npcR8d2732'

describe('NPC 热情朗', () => {
  it('每人都有热情朗记录', () => {
    for (const key of Object.keys(R8D2732)) {
      const v = r8d2732Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2732Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2732)[0]
    const v = r8d2732Of(key)!
    v.text = '污染'
    expect(r8d2732Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2732Of(bad)).toBeNull()
      expect(r8d2732Line(bad)).toBe('')
      expect(r8d2732Level(bad)).toBe(0)
      expect(isR8D2732(bad)).toBe(false)
    }
  })

  it('r8d2732Ids 与表键一致', () => {
    expect(r8d2732Ids()).toEqual(Object.keys(R8D2732))
  })

  it('r8d2732Level / isR8D2732 一致', () => {
    for (const key of Object.keys(R8D2732)) expect(r8d2732Level(key)).toBe(r8d2732Of(key)!.level)
    const hit = Object.keys(R8D2732).find((k) => r8d2732Level(k) >= 2)!
    expect(isR8D2732(hit)).toBe(true)
    expect(isR8D2732('nope')).toBe(false)
  })

  it('r8d2732Line 含文字', () => {
    const key = Object.keys(R8D2732)[0]
    expect(r8d2732Line(key)).toContain(r8d2732Of(key)!.text)
  })
})
