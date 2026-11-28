import { describe, it, expect } from 'vitest'
import { R8D0599, r8d0599Of, r8d0599Line, r8d0599Level, isR8D0599, r8d0599Ids } from '../shared/social/npcR8d0599'

describe('NPC 机智神', () => {
  it('每人都有机智神记录', () => {
    for (const key of Object.keys(R8D0599)) {
      const v = r8d0599Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0599Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0599)[0]
    const v = r8d0599Of(key)!
    v.text = '污染'
    expect(r8d0599Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0599Of(bad)).toBeNull()
      expect(r8d0599Line(bad)).toBe('')
      expect(r8d0599Level(bad)).toBe(0)
      expect(isR8D0599(bad)).toBe(false)
    }
  })

  it('r8d0599Ids 与表键一致', () => {
    expect(r8d0599Ids()).toEqual(Object.keys(R8D0599))
  })

  it('r8d0599Level / isR8D0599 一致', () => {
    for (const key of Object.keys(R8D0599)) expect(r8d0599Level(key)).toBe(r8d0599Of(key)!.level)
    const hit = Object.keys(R8D0599).find((k) => r8d0599Level(k) >= 4)!
    expect(isR8D0599(hit)).toBe(true)
    expect(isR8D0599('nope')).toBe(false)
  })

  it('r8d0599Line 含文字', () => {
    const key = Object.keys(R8D0599)[0]
    expect(r8d0599Line(key)).toContain(r8d0599Of(key)!.text)
  })
})
