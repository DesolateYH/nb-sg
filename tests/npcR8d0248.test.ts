import { describe, it, expect } from 'vitest'
import { R8D0248, r8d0248Of, r8d0248Line, r8d0248Level, isR8D0248, r8d0248Ids } from '../shared/social/npcR8d0248'

describe('NPC 老练性', () => {
  it('每人都有老练性记录', () => {
    for (const key of Object.keys(R8D0248)) {
      const v = r8d0248Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0248Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0248)[0]
    const v = r8d0248Of(key)!
    v.text = '污染'
    expect(r8d0248Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0248Of(bad)).toBeNull()
      expect(r8d0248Line(bad)).toBe('')
      expect(r8d0248Level(bad)).toBe(0)
      expect(isR8D0248(bad)).toBe(false)
    }
  })

  it('r8d0248Ids 与表键一致', () => {
    expect(r8d0248Ids()).toEqual(Object.keys(R8D0248))
  })

  it('r8d0248Level / isR8D0248 一致', () => {
    for (const key of Object.keys(R8D0248)) expect(r8d0248Level(key)).toBe(r8d0248Of(key)!.level)
    const hit = Object.keys(R8D0248).find((k) => r8d0248Level(k) >= 3)!
    expect(isR8D0248(hit)).toBe(true)
    expect(isR8D0248('nope')).toBe(false)
  })

  it('r8d0248Line 含文字', () => {
    const key = Object.keys(R8D0248)[0]
    expect(r8d0248Line(key)).toContain(r8d0248Of(key)!.text)
  })
})
