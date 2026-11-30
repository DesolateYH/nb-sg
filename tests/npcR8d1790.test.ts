import { describe, it, expect } from 'vitest'
import { R8D1790, r8d1790Of, r8d1790Line, r8d1790Level, isR8D1790, r8d1790Ids } from '../shared/social/npcR8d1790'

describe('NPC 守时品', () => {
  it('每人都有守时品记录', () => {
    for (const key of Object.keys(R8D1790)) {
      const v = r8d1790Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1790Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1790)[0]
    const v = r8d1790Of(key)!
    v.text = '污染'
    expect(r8d1790Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1790Of(bad)).toBeNull()
      expect(r8d1790Line(bad)).toBe('')
      expect(r8d1790Level(bad)).toBe(0)
      expect(isR8D1790(bad)).toBe(false)
    }
  })

  it('r8d1790Ids 与表键一致', () => {
    expect(r8d1790Ids()).toEqual(Object.keys(R8D1790))
  })

  it('r8d1790Level / isR8D1790 一致', () => {
    for (const key of Object.keys(R8D1790)) expect(r8d1790Level(key)).toBe(r8d1790Of(key)!.level)
    const hit = Object.keys(R8D1790).find((k) => r8d1790Level(k) >= 5)!
    expect(isR8D1790(hit)).toBe(true)
    expect(isR8D1790('nope')).toBe(false)
  })

  it('r8d1790Line 含文字', () => {
    const key = Object.keys(R8D1790)[0]
    expect(r8d1790Line(key)).toContain(r8d1790Of(key)!.text)
  })
})
