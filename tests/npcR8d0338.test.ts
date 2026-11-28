import { describe, it, expect } from 'vitest'
import { R8D0338, r8d0338Of, r8d0338Line, r8d0338Level, isR8D0338, r8d0338Ids } from '../shared/social/npcR8d0338'

describe('NPC 和善心', () => {
  it('每人都有和善心记录', () => {
    for (const key of Object.keys(R8D0338)) {
      const v = r8d0338Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0338Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0338)[0]
    const v = r8d0338Of(key)!
    v.text = '污染'
    expect(r8d0338Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0338Of(bad)).toBeNull()
      expect(r8d0338Line(bad)).toBe('')
      expect(r8d0338Level(bad)).toBe(0)
      expect(isR8D0338(bad)).toBe(false)
    }
  })

  it('r8d0338Ids 与表键一致', () => {
    expect(r8d0338Ids()).toEqual(Object.keys(R8D0338))
  })

  it('r8d0338Level / isR8D0338 一致', () => {
    for (const key of Object.keys(R8D0338)) expect(r8d0338Level(key)).toBe(r8d0338Of(key)!.level)
    const hit = Object.keys(R8D0338).find((k) => r8d0338Level(k) >= 3)!
    expect(isR8D0338(hit)).toBe(true)
    expect(isR8D0338('nope')).toBe(false)
  })

  it('r8d0338Line 含文字', () => {
    const key = Object.keys(R8D0338)[0]
    expect(r8d0338Line(key)).toContain(r8d0338Of(key)!.text)
  })
})
