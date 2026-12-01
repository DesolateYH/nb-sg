import { describe, it, expect } from 'vitest'
import { R8D2748, r8d2748Of, r8d2748Line, r8d2748Level, isR8D2748, r8d2748Ids } from '../shared/social/npcR8d2748'

describe('NPC 老练朗', () => {
  it('每人都有老练朗记录', () => {
    for (const key of Object.keys(R8D2748)) {
      const v = r8d2748Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2748Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2748)[0]
    const v = r8d2748Of(key)!
    v.text = '污染'
    expect(r8d2748Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2748Of(bad)).toBeNull()
      expect(r8d2748Line(bad)).toBe('')
      expect(r8d2748Level(bad)).toBe(0)
      expect(isR8D2748(bad)).toBe(false)
    }
  })

  it('r8d2748Ids 与表键一致', () => {
    expect(r8d2748Ids()).toEqual(Object.keys(R8D2748))
  })

  it('r8d2748Level / isR8D2748 一致', () => {
    for (const key of Object.keys(R8D2748)) expect(r8d2748Level(key)).toBe(r8d2748Of(key)!.level)
    const hit = Object.keys(R8D2748).find((k) => r8d2748Level(k) >= 3)!
    expect(isR8D2748(hit)).toBe(true)
    expect(isR8D2748('nope')).toBe(false)
  })

  it('r8d2748Line 含文字', () => {
    const key = Object.keys(R8D2748)[0]
    expect(r8d2748Line(key)).toContain(r8d2748Of(key)!.text)
  })
})
