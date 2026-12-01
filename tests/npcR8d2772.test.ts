import { describe, it, expect } from 'vitest'
import { R8D2772, r8d2772Of, r8d2772Line, r8d2772Level, isR8D2772, r8d2772Ids } from '../shared/social/npcR8d2772'

describe('NPC 豪爽朗', () => {
  it('每人都有豪爽朗记录', () => {
    for (const key of Object.keys(R8D2772)) {
      const v = r8d2772Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2772Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2772)[0]
    const v = r8d2772Of(key)!
    v.text = '污染'
    expect(r8d2772Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2772Of(bad)).toBeNull()
      expect(r8d2772Line(bad)).toBe('')
      expect(r8d2772Level(bad)).toBe(0)
      expect(isR8D2772(bad)).toBe(false)
    }
  })

  it('r8d2772Ids 与表键一致', () => {
    expect(r8d2772Ids()).toEqual(Object.keys(R8D2772))
  })

  it('r8d2772Level / isR8D2772 一致', () => {
    for (const key of Object.keys(R8D2772)) expect(r8d2772Level(key)).toBe(r8d2772Of(key)!.level)
    const hit = Object.keys(R8D2772).find((k) => r8d2772Level(k) >= 2)!
    expect(isR8D2772(hit)).toBe(true)
    expect(isR8D2772('nope')).toBe(false)
  })

  it('r8d2772Line 含文字', () => {
    const key = Object.keys(R8D2772)[0]
    expect(r8d2772Line(key)).toContain(r8d2772Of(key)!.text)
  })
})
