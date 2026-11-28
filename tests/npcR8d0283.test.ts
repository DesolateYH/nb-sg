import { describe, it, expect } from 'vitest'
import { R8D0283, r8d0283Of, r8d0283Line, r8d0283Level, isR8D0283, r8d0283Ids } from '../shared/social/npcR8d0283'

describe('NPC 勤俭性', () => {
  it('每人都有勤俭性记录', () => {
    for (const key of Object.keys(R8D0283)) {
      const v = r8d0283Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0283Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0283)[0]
    const v = r8d0283Of(key)!
    v.text = '污染'
    expect(r8d0283Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0283Of(bad)).toBeNull()
      expect(r8d0283Line(bad)).toBe('')
      expect(r8d0283Level(bad)).toBe(0)
      expect(isR8D0283(bad)).toBe(false)
    }
  })

  it('r8d0283Ids 与表键一致', () => {
    expect(r8d0283Ids()).toEqual(Object.keys(R8D0283))
  })

  it('r8d0283Level / isR8D0283 一致', () => {
    for (const key of Object.keys(R8D0283)) expect(r8d0283Level(key)).toBe(r8d0283Of(key)!.level)
    const hit = Object.keys(R8D0283).find((k) => r8d0283Level(k) >= 3)!
    expect(isR8D0283(hit)).toBe(true)
    expect(isR8D0283('nope')).toBe(false)
  })

  it('r8d0283Line 含文字', () => {
    const key = Object.keys(R8D0283)[0]
    expect(r8d0283Line(key)).toContain(r8d0283Of(key)!.text)
  })
})
