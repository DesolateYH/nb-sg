import { describe, it, expect } from 'vitest'
import { R8D2664, r8d2664Of, r8d2664Line, r8d2664Level, isR8D2664, r8d2664Ids } from '../shared/social/npcR8d2664'

describe('NPC 滑稽韧', () => {
  it('每人都有滑稽韧记录', () => {
    for (const key of Object.keys(R8D2664)) {
      const v = r8d2664Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2664Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2664)[0]
    const v = r8d2664Of(key)!
    v.text = '污染'
    expect(r8d2664Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2664Of(bad)).toBeNull()
      expect(r8d2664Line(bad)).toBe('')
      expect(r8d2664Level(bad)).toBe(0)
      expect(isR8D2664(bad)).toBe(false)
    }
  })

  it('r8d2664Ids 与表键一致', () => {
    expect(r8d2664Ids()).toEqual(Object.keys(R8D2664))
  })

  it('r8d2664Level / isR8D2664 一致', () => {
    for (const key of Object.keys(R8D2664)) expect(r8d2664Level(key)).toBe(r8d2664Of(key)!.level)
    const hit = Object.keys(R8D2664).find((k) => r8d2664Level(k) >= 4)!
    expect(isR8D2664(hit)).toBe(true)
    expect(isR8D2664('nope')).toBe(false)
  })

  it('r8d2664Line 含文字', () => {
    const key = Object.keys(R8D2664)[0]
    expect(r8d2664Line(key)).toContain(r8d2664Of(key)!.text)
  })
})
