import { describe, it, expect } from 'vitest'
import { R8D1693, r8d1693Of, r8d1693Line, r8d1693Level, isR8D1693, r8d1693Ids } from '../shared/social/npcR8d1693'

describe('NPC 无私识', () => {
  it('每人都有无私识记录', () => {
    for (const key of Object.keys(R8D1693)) {
      const v = r8d1693Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1693Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1693)[0]
    const v = r8d1693Of(key)!
    v.text = '污染'
    expect(r8d1693Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1693Of(bad)).toBeNull()
      expect(r8d1693Line(bad)).toBe('')
      expect(r8d1693Level(bad)).toBe(0)
      expect(isR8D1693(bad)).toBe(false)
    }
  })

  it('r8d1693Ids 与表键一致', () => {
    expect(r8d1693Ids()).toEqual(Object.keys(R8D1693))
  })

  it('r8d1693Level / isR8D1693 一致', () => {
    for (const key of Object.keys(R8D1693)) expect(r8d1693Level(key)).toBe(r8d1693Of(key)!.level)
    const hit = Object.keys(R8D1693).find((k) => r8d1693Level(k) >= 3)!
    expect(isR8D1693(hit)).toBe(true)
    expect(isR8D1693('nope')).toBe(false)
  })

  it('r8d1693Line 含文字', () => {
    const key = Object.keys(R8D1693)[0]
    expect(r8d1693Line(key)).toContain(r8d1693Of(key)!.text)
  })
})
