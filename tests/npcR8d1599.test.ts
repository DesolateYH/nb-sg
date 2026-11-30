import { describe, it, expect } from 'vitest'
import { R8D1599, r8d1599Of, r8d1599Line, r8d1599Level, isR8D1599, r8d1599Ids } from '../shared/social/npcR8d1599'

describe('NPC 机智见', () => {
  it('每人都有机智见记录', () => {
    for (const key of Object.keys(R8D1599)) {
      const v = r8d1599Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1599Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1599)[0]
    const v = r8d1599Of(key)!
    v.text = '污染'
    expect(r8d1599Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1599Of(bad)).toBeNull()
      expect(r8d1599Line(bad)).toBe('')
      expect(r8d1599Level(bad)).toBe(0)
      expect(isR8D1599(bad)).toBe(false)
    }
  })

  it('r8d1599Ids 与表键一致', () => {
    expect(r8d1599Ids()).toEqual(Object.keys(R8D1599))
  })

  it('r8d1599Level / isR8D1599 一致', () => {
    for (const key of Object.keys(R8D1599)) expect(r8d1599Level(key)).toBe(r8d1599Of(key)!.level)
    const hit = Object.keys(R8D1599).find((k) => r8d1599Level(k) >= 4)!
    expect(isR8D1599(hit)).toBe(true)
    expect(isR8D1599('nope')).toBe(false)
  })

  it('r8d1599Line 含文字', () => {
    const key = Object.keys(R8D1599)[0]
    expect(r8d1599Line(key)).toContain(r8d1599Of(key)!.text)
  })
})
