import { describe, it, expect } from 'vitest'
import { R8D1748, r8d1748Of, r8d1748Line, r8d1748Level, isR8D1748, r8d1748Ids } from '../shared/social/npcR8d1748'

describe('NPC 老练品', () => {
  it('每人都有老练品记录', () => {
    for (const key of Object.keys(R8D1748)) {
      const v = r8d1748Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1748Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1748)[0]
    const v = r8d1748Of(key)!
    v.text = '污染'
    expect(r8d1748Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1748Of(bad)).toBeNull()
      expect(r8d1748Line(bad)).toBe('')
      expect(r8d1748Level(bad)).toBe(0)
      expect(isR8D1748(bad)).toBe(false)
    }
  })

  it('r8d1748Ids 与表键一致', () => {
    expect(r8d1748Ids()).toEqual(Object.keys(R8D1748))
  })

  it('r8d1748Level / isR8D1748 一致', () => {
    for (const key of Object.keys(R8D1748)) expect(r8d1748Level(key)).toBe(r8d1748Of(key)!.level)
    const hit = Object.keys(R8D1748).find((k) => r8d1748Level(k) >= 3)!
    expect(isR8D1748(hit)).toBe(true)
    expect(isR8D1748('nope')).toBe(false)
  })

  it('r8d1748Line 含文字', () => {
    const key = Object.keys(R8D1748)[0]
    expect(r8d1748Line(key)).toContain(r8d1748Of(key)!.text)
  })
})
