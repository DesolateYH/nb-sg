import { describe, it, expect } from 'vitest'
import { R8D0693, r8d0693Of, r8d0693Line, r8d0693Level, isR8D0693, r8d0693Ids } from '../shared/social/npcR8d0693'

describe('NPC 无私韵', () => {
  it('每人都有无私韵记录', () => {
    for (const key of Object.keys(R8D0693)) {
      const v = r8d0693Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0693Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0693)[0]
    const v = r8d0693Of(key)!
    v.text = '污染'
    expect(r8d0693Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0693Of(bad)).toBeNull()
      expect(r8d0693Line(bad)).toBe('')
      expect(r8d0693Level(bad)).toBe(0)
      expect(isR8D0693(bad)).toBe(false)
    }
  })

  it('r8d0693Ids 与表键一致', () => {
    expect(r8d0693Ids()).toEqual(Object.keys(R8D0693))
  })

  it('r8d0693Level / isR8D0693 一致', () => {
    for (const key of Object.keys(R8D0693)) expect(r8d0693Level(key)).toBe(r8d0693Of(key)!.level)
    const hit = Object.keys(R8D0693).find((k) => r8d0693Level(k) >= 3)!
    expect(isR8D0693(hit)).toBe(true)
    expect(isR8D0693('nope')).toBe(false)
  })

  it('r8d0693Line 含文字', () => {
    const key = Object.keys(R8D0693)[0]
    expect(r8d0693Line(key)).toContain(r8d0693Of(key)!.text)
  })
})
