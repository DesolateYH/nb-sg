import { describe, it, expect } from 'vitest'
import { R8D1338, r8d1338Of, r8d1338Line, r8d1338Level, isR8D1338, r8d1338Ids } from '../shared/social/npcR8d1338'

describe('NPC 和善念', () => {
  it('每人都有和善念记录', () => {
    for (const key of Object.keys(R8D1338)) {
      const v = r8d1338Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1338Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1338)[0]
    const v = r8d1338Of(key)!
    v.text = '污染'
    expect(r8d1338Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1338Of(bad)).toBeNull()
      expect(r8d1338Line(bad)).toBe('')
      expect(r8d1338Level(bad)).toBe(0)
      expect(isR8D1338(bad)).toBe(false)
    }
  })

  it('r8d1338Ids 与表键一致', () => {
    expect(r8d1338Ids()).toEqual(Object.keys(R8D1338))
  })

  it('r8d1338Level / isR8D1338 一致', () => {
    for (const key of Object.keys(R8D1338)) expect(r8d1338Level(key)).toBe(r8d1338Of(key)!.level)
    const hit = Object.keys(R8D1338).find((k) => r8d1338Level(k) >= 3)!
    expect(isR8D1338(hit)).toBe(true)
    expect(isR8D1338('nope')).toBe(false)
  })

  it('r8d1338Line 含文字', () => {
    const key = Object.keys(R8D1338)[0]
    expect(r8d1338Line(key)).toContain(r8d1338Of(key)!.text)
  })
})
