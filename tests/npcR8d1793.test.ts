import { describe, it, expect } from 'vitest'
import { R8D1793, r8d1793Of, r8d1793Line, r8d1793Level, isR8D1793, r8d1793Ids } from '../shared/social/npcR8d1793'

describe('NPC 无私品', () => {
  it('每人都有无私品记录', () => {
    for (const key of Object.keys(R8D1793)) {
      const v = r8d1793Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1793Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1793)[0]
    const v = r8d1793Of(key)!
    v.text = '污染'
    expect(r8d1793Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1793Of(bad)).toBeNull()
      expect(r8d1793Line(bad)).toBe('')
      expect(r8d1793Level(bad)).toBe(0)
      expect(isR8D1793(bad)).toBe(false)
    }
  })

  it('r8d1793Ids 与表键一致', () => {
    expect(r8d1793Ids()).toEqual(Object.keys(R8D1793))
  })

  it('r8d1793Level / isR8D1793 一致', () => {
    for (const key of Object.keys(R8D1793)) expect(r8d1793Level(key)).toBe(r8d1793Of(key)!.level)
    const hit = Object.keys(R8D1793).find((k) => r8d1793Level(k) >= 3)!
    expect(isR8D1793(hit)).toBe(true)
    expect(isR8D1793('nope')).toBe(false)
  })

  it('r8d1793Line 含文字', () => {
    const key = Object.keys(R8D1793)[0]
    expect(r8d1793Line(key)).toContain(r8d1793Of(key)!.text)
  })
})
