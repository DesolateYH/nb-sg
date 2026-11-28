import { describe, it, expect } from 'vitest'
import { SYMPATHIES, sympathyOf, sympathyLine, sympathyLevel, isSympathetic, sympathyIds } from '../shared/social/npcSympathy'

describe('NPC 同情', () => {
  it('每人都有同情记录', () => {
    for (const key of Object.keys(SYMPATHIES)) {
      const v = sympathyOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('sympathyOf 返回副本，未知给 null', () => {
    const key = Object.keys(SYMPATHIES)[0]
    const v = sympathyOf(key)!
    v.text = '污染'
    expect(sympathyOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(sympathyOf(bad)).toBeNull()
      expect(sympathyLine(bad)).toBe('')
      expect(sympathyLevel(bad)).toBe(0)
      expect(isSympathetic(bad)).toBe(false)
    }
  })

  it('sympathyIds 与表键一致', () => {
    expect(sympathyIds()).toEqual(Object.keys(SYMPATHIES))
  })

  it('sympathyLevel / isSympathetic 一致', () => {
    for (const key of Object.keys(SYMPATHIES)) expect(sympathyLevel(key)).toBe(sympathyOf(key)!.level)
    const hit = Object.keys(SYMPATHIES).find((k) => sympathyLevel(k) >= 6)!
    expect(isSympathetic(hit)).toBe(true)
    expect(isSympathetic('nope')).toBe(false)
  })

  it('sympathyLine 含文字', () => {
    const key = Object.keys(SYMPATHIES)[0]
    expect(sympathyLine(key)).toContain(sympathyOf(key)!.text)
  })
})
