import { describe, it, expect } from 'vitest'
import { R8D2338, r8d2338Of, r8d2338Line, r8d2338Level, isR8D2338, r8d2338Ids } from '../shared/social/npcR8d2338'

describe('NPC 和善魂', () => {
  it('每人都有和善魂记录', () => {
    for (const key of Object.keys(R8D2338)) {
      const v = r8d2338Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2338Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2338)[0]
    const v = r8d2338Of(key)!
    v.text = '污染'
    expect(r8d2338Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2338Of(bad)).toBeNull()
      expect(r8d2338Line(bad)).toBe('')
      expect(r8d2338Level(bad)).toBe(0)
      expect(isR8D2338(bad)).toBe(false)
    }
  })

  it('r8d2338Ids 与表键一致', () => {
    expect(r8d2338Ids()).toEqual(Object.keys(R8D2338))
  })

  it('r8d2338Level / isR8D2338 一致', () => {
    for (const key of Object.keys(R8D2338)) expect(r8d2338Level(key)).toBe(r8d2338Of(key)!.level)
    const hit = Object.keys(R8D2338).find((k) => r8d2338Level(k) >= 3)!
    expect(isR8D2338(hit)).toBe(true)
    expect(isR8D2338('nope')).toBe(false)
  })

  it('r8d2338Line 含文字', () => {
    const key = Object.keys(R8D2338)[0]
    expect(r8d2338Line(key)).toContain(r8d2338Of(key)!.text)
  })
})
