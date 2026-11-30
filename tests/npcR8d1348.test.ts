import { describe, it, expect } from 'vitest'
import { R8D1348, r8d1348Of, r8d1348Line, r8d1348Level, isR8D1348, r8d1348Ids } from '../shared/social/npcR8d1348'

describe('NPC 老练念', () => {
  it('每人都有老练念记录', () => {
    for (const key of Object.keys(R8D1348)) {
      const v = r8d1348Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1348Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1348)[0]
    const v = r8d1348Of(key)!
    v.text = '污染'
    expect(r8d1348Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1348Of(bad)).toBeNull()
      expect(r8d1348Line(bad)).toBe('')
      expect(r8d1348Level(bad)).toBe(0)
      expect(isR8D1348(bad)).toBe(false)
    }
  })

  it('r8d1348Ids 与表键一致', () => {
    expect(r8d1348Ids()).toEqual(Object.keys(R8D1348))
  })

  it('r8d1348Level / isR8D1348 一致', () => {
    for (const key of Object.keys(R8D1348)) expect(r8d1348Level(key)).toBe(r8d1348Of(key)!.level)
    const hit = Object.keys(R8D1348).find((k) => r8d1348Level(k) >= 3)!
    expect(isR8D1348(hit)).toBe(true)
    expect(isR8D1348('nope')).toBe(false)
  })

  it('r8d1348Line 含文字', () => {
    const key = Object.keys(R8D1348)[0]
    expect(r8d1348Line(key)).toContain(r8d1348Of(key)!.text)
  })
})
