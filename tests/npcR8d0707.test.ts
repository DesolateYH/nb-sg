import { describe, it, expect } from 'vitest'
import { R8D0707, r8d0707Of, r8d0707Line, r8d0707Level, isR8D0707, r8d0707Ids } from '../shared/social/npcR8d0707'

describe('NPC 坚毅骨', () => {
  it('每人都有坚毅骨记录', () => {
    for (const key of Object.keys(R8D0707)) {
      const v = r8d0707Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0707Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0707)[0]
    const v = r8d0707Of(key)!
    v.text = '污染'
    expect(r8d0707Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0707Of(bad)).toBeNull()
      expect(r8d0707Line(bad)).toBe('')
      expect(r8d0707Level(bad)).toBe(0)
      expect(isR8D0707(bad)).toBe(false)
    }
  })

  it('r8d0707Ids 与表键一致', () => {
    expect(r8d0707Ids()).toEqual(Object.keys(R8D0707))
  })

  it('r8d0707Level / isR8D0707 一致', () => {
    for (const key of Object.keys(R8D0707)) expect(r8d0707Level(key)).toBe(r8d0707Of(key)!.level)
    const hit = Object.keys(R8D0707).find((k) => r8d0707Level(k) >= 2)!
    expect(isR8D0707(hit)).toBe(true)
    expect(isR8D0707('nope')).toBe(false)
  })

  it('r8d0707Line 含文字', () => {
    const key = Object.keys(R8D0707)[0]
    expect(r8d0707Line(key)).toContain(r8d0707Of(key)!.text)
  })
})
