import { describe, it, expect } from 'vitest'
import { R8D2283, r8d2283Of, r8d2283Line, r8d2283Level, isR8D2283, r8d2283Ids } from '../shared/social/npcR8d2283'

describe('NPC 勤俭态', () => {
  it('每人都有勤俭态记录', () => {
    for (const key of Object.keys(R8D2283)) {
      const v = r8d2283Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2283Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2283)[0]
    const v = r8d2283Of(key)!
    v.text = '污染'
    expect(r8d2283Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2283Of(bad)).toBeNull()
      expect(r8d2283Line(bad)).toBe('')
      expect(r8d2283Level(bad)).toBe(0)
      expect(isR8D2283(bad)).toBe(false)
    }
  })

  it('r8d2283Ids 与表键一致', () => {
    expect(r8d2283Ids()).toEqual(Object.keys(R8D2283))
  })

  it('r8d2283Level / isR8D2283 一致', () => {
    for (const key of Object.keys(R8D2283)) expect(r8d2283Level(key)).toBe(r8d2283Of(key)!.level)
    const hit = Object.keys(R8D2283).find((k) => r8d2283Level(k) >= 3)!
    expect(isR8D2283(hit)).toBe(true)
    expect(isR8D2283('nope')).toBe(false)
  })

  it('r8d2283Line 含文字', () => {
    const key = Object.keys(R8D2283)[0]
    expect(r8d2283Line(key)).toContain(r8d2283Of(key)!.text)
  })
})
