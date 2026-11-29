import { describe, it, expect } from 'vitest'
import { R8D0664, r8d0664Of, r8d0664Line, r8d0664Level, isR8D0664, r8d0664Ids } from '../shared/social/npcR8d0664'

describe('NPC 滑稽韵', () => {
  it('每人都有滑稽韵记录', () => {
    for (const key of Object.keys(R8D0664)) {
      const v = r8d0664Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0664Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0664)[0]
    const v = r8d0664Of(key)!
    v.text = '污染'
    expect(r8d0664Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0664Of(bad)).toBeNull()
      expect(r8d0664Line(bad)).toBe('')
      expect(r8d0664Level(bad)).toBe(0)
      expect(isR8D0664(bad)).toBe(false)
    }
  })

  it('r8d0664Ids 与表键一致', () => {
    expect(r8d0664Ids()).toEqual(Object.keys(R8D0664))
  })

  it('r8d0664Level / isR8D0664 一致', () => {
    for (const key of Object.keys(R8D0664)) expect(r8d0664Level(key)).toBe(r8d0664Of(key)!.level)
    const hit = Object.keys(R8D0664).find((k) => r8d0664Level(k) >= 4)!
    expect(isR8D0664(hit)).toBe(true)
    expect(isR8D0664('nope')).toBe(false)
  })

  it('r8d0664Line 含文字', () => {
    const key = Object.keys(R8D0664)[0]
    expect(r8d0664Line(key)).toContain(r8d0664Of(key)!.text)
  })
})
