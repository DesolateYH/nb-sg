import { describe, it, expect } from 'vitest'
import { R8D2348, r8d2348Of, r8d2348Line, r8d2348Level, isR8D2348, r8d2348Ids } from '../shared/social/npcR8d2348'

describe('NPC 老练魂', () => {
  it('每人都有老练魂记录', () => {
    for (const key of Object.keys(R8D2348)) {
      const v = r8d2348Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2348Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2348)[0]
    const v = r8d2348Of(key)!
    v.text = '污染'
    expect(r8d2348Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2348Of(bad)).toBeNull()
      expect(r8d2348Line(bad)).toBe('')
      expect(r8d2348Level(bad)).toBe(0)
      expect(isR8D2348(bad)).toBe(false)
    }
  })

  it('r8d2348Ids 与表键一致', () => {
    expect(r8d2348Ids()).toEqual(Object.keys(R8D2348))
  })

  it('r8d2348Level / isR8D2348 一致', () => {
    for (const key of Object.keys(R8D2348)) expect(r8d2348Level(key)).toBe(r8d2348Of(key)!.level)
    const hit = Object.keys(R8D2348).find((k) => r8d2348Level(k) >= 3)!
    expect(isR8D2348(hit)).toBe(true)
    expect(isR8D2348('nope')).toBe(false)
  })

  it('r8d2348Line 含文字', () => {
    const key = Object.keys(R8D2348)[0]
    expect(r8d2348Line(key)).toContain(r8d2348Of(key)!.text)
  })
})
