import { describe, it, expect } from 'vitest'
import { R8D0348, r8d0348Of, r8d0348Line, r8d0348Level, isR8D0348, r8d0348Ids } from '../shared/social/npcR8d0348'

describe('NPC 老练心', () => {
  it('每人都有老练心记录', () => {
    for (const key of Object.keys(R8D0348)) {
      const v = r8d0348Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0348Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0348)[0]
    const v = r8d0348Of(key)!
    v.text = '污染'
    expect(r8d0348Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0348Of(bad)).toBeNull()
      expect(r8d0348Line(bad)).toBe('')
      expect(r8d0348Level(bad)).toBe(0)
      expect(isR8D0348(bad)).toBe(false)
    }
  })

  it('r8d0348Ids 与表键一致', () => {
    expect(r8d0348Ids()).toEqual(Object.keys(R8D0348))
  })

  it('r8d0348Level / isR8D0348 一致', () => {
    for (const key of Object.keys(R8D0348)) expect(r8d0348Level(key)).toBe(r8d0348Of(key)!.level)
    const hit = Object.keys(R8D0348).find((k) => r8d0348Level(k) >= 3)!
    expect(isR8D0348(hit)).toBe(true)
    expect(isR8D0348('nope')).toBe(false)
  })

  it('r8d0348Line 含文字', () => {
    const key = Object.keys(R8D0348)[0]
    expect(r8d0348Line(key)).toContain(r8d0348Of(key)!.text)
  })
})
