import { describe, it, expect } from 'vitest'
import { R8D1732, r8d1732Of, r8d1732Line, r8d1732Level, isR8D1732, r8d1732Ids } from '../shared/social/npcR8d1732'

describe('NPC 热情品', () => {
  it('每人都有热情品记录', () => {
    for (const key of Object.keys(R8D1732)) {
      const v = r8d1732Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1732Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1732)[0]
    const v = r8d1732Of(key)!
    v.text = '污染'
    expect(r8d1732Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1732Of(bad)).toBeNull()
      expect(r8d1732Line(bad)).toBe('')
      expect(r8d1732Level(bad)).toBe(0)
      expect(isR8D1732(bad)).toBe(false)
    }
  })

  it('r8d1732Ids 与表键一致', () => {
    expect(r8d1732Ids()).toEqual(Object.keys(R8D1732))
  })

  it('r8d1732Level / isR8D1732 一致', () => {
    for (const key of Object.keys(R8D1732)) expect(r8d1732Level(key)).toBe(r8d1732Of(key)!.level)
    const hit = Object.keys(R8D1732).find((k) => r8d1732Level(k) >= 2)!
    expect(isR8D1732(hit)).toBe(true)
    expect(isR8D1732('nope')).toBe(false)
  })

  it('r8d1732Line 含文字', () => {
    const key = Object.keys(R8D1732)[0]
    expect(r8d1732Line(key)).toContain(r8d1732Of(key)!.text)
  })
})
