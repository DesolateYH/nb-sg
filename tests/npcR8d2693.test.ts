import { describe, it, expect } from 'vitest'
import { R8D2693, r8d2693Of, r8d2693Line, r8d2693Level, isR8D2693, r8d2693Ids } from '../shared/social/npcR8d2693'

describe('NPC 无私韧', () => {
  it('每人都有无私韧记录', () => {
    for (const key of Object.keys(R8D2693)) {
      const v = r8d2693Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2693Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2693)[0]
    const v = r8d2693Of(key)!
    v.text = '污染'
    expect(r8d2693Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2693Of(bad)).toBeNull()
      expect(r8d2693Line(bad)).toBe('')
      expect(r8d2693Level(bad)).toBe(0)
      expect(isR8D2693(bad)).toBe(false)
    }
  })

  it('r8d2693Ids 与表键一致', () => {
    expect(r8d2693Ids()).toEqual(Object.keys(R8D2693))
  })

  it('r8d2693Level / isR8D2693 一致', () => {
    for (const key of Object.keys(R8D2693)) expect(r8d2693Level(key)).toBe(r8d2693Of(key)!.level)
    const hit = Object.keys(R8D2693).find((k) => r8d2693Level(k) >= 3)!
    expect(isR8D2693(hit)).toBe(true)
    expect(isR8D2693('nope')).toBe(false)
  })

  it('r8d2693Line 含文字', () => {
    const key = Object.keys(R8D2693)[0]
    expect(r8d2693Line(key)).toContain(r8d2693Of(key)!.text)
  })
})
