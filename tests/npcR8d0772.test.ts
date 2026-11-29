import { describe, it, expect } from 'vitest'
import { R8D0772, r8d0772Of, r8d0772Line, r8d0772Level, isR8D0772, r8d0772Ids } from '../shared/social/npcR8d0772'

describe('NPC 豪爽骨', () => {
  it('每人都有豪爽骨记录', () => {
    for (const key of Object.keys(R8D0772)) {
      const v = r8d0772Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0772Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0772)[0]
    const v = r8d0772Of(key)!
    v.text = '污染'
    expect(r8d0772Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0772Of(bad)).toBeNull()
      expect(r8d0772Line(bad)).toBe('')
      expect(r8d0772Level(bad)).toBe(0)
      expect(isR8D0772(bad)).toBe(false)
    }
  })

  it('r8d0772Ids 与表键一致', () => {
    expect(r8d0772Ids()).toEqual(Object.keys(R8D0772))
  })

  it('r8d0772Level / isR8D0772 一致', () => {
    for (const key of Object.keys(R8D0772)) expect(r8d0772Level(key)).toBe(r8d0772Of(key)!.level)
    const hit = Object.keys(R8D0772).find((k) => r8d0772Level(k) >= 2)!
    expect(isR8D0772(hit)).toBe(true)
    expect(isR8D0772('nope')).toBe(false)
  })

  it('r8d0772Line 含文字', () => {
    const key = Object.keys(R8D0772)[0]
    expect(r8d0772Line(key)).toContain(r8d0772Of(key)!.text)
  })
})
