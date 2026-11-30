import { describe, it, expect } from 'vitest'
import { R8D1618, r8d1618Of, r8d1618Line, r8d1618Level, isR8D1618, r8d1618Ids } from '../shared/social/npcR8d1618'

describe('NPC 勤勉识', () => {
  it('每人都有勤勉识记录', () => {
    for (const key of Object.keys(R8D1618)) {
      const v = r8d1618Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1618Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1618)[0]
    const v = r8d1618Of(key)!
    v.text = '污染'
    expect(r8d1618Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1618Of(bad)).toBeNull()
      expect(r8d1618Line(bad)).toBe('')
      expect(r8d1618Level(bad)).toBe(0)
      expect(isR8D1618(bad)).toBe(false)
    }
  })

  it('r8d1618Ids 与表键一致', () => {
    expect(r8d1618Ids()).toEqual(Object.keys(R8D1618))
  })

  it('r8d1618Level / isR8D1618 一致', () => {
    for (const key of Object.keys(R8D1618)) expect(r8d1618Level(key)).toBe(r8d1618Of(key)!.level)
    const hit = Object.keys(R8D1618).find((k) => r8d1618Level(k) >= 3)!
    expect(isR8D1618(hit)).toBe(true)
    expect(isR8D1618('nope')).toBe(false)
  })

  it('r8d1618Line 含文字', () => {
    const key = Object.keys(R8D1618)[0]
    expect(r8d1618Line(key)).toContain(r8d1618Of(key)!.text)
  })
})
