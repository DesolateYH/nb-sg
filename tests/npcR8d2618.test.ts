import { describe, it, expect } from 'vitest'
import { R8D2618, r8d2618Of, r8d2618Line, r8d2618Level, isR8D2618, r8d2618Ids } from '../shared/social/npcR8d2618'

describe('NPC 勤勉韧', () => {
  it('每人都有勤勉韧记录', () => {
    for (const key of Object.keys(R8D2618)) {
      const v = r8d2618Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2618Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2618)[0]
    const v = r8d2618Of(key)!
    v.text = '污染'
    expect(r8d2618Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2618Of(bad)).toBeNull()
      expect(r8d2618Line(bad)).toBe('')
      expect(r8d2618Level(bad)).toBe(0)
      expect(isR8D2618(bad)).toBe(false)
    }
  })

  it('r8d2618Ids 与表键一致', () => {
    expect(r8d2618Ids()).toEqual(Object.keys(R8D2618))
  })

  it('r8d2618Level / isR8D2618 一致', () => {
    for (const key of Object.keys(R8D2618)) expect(r8d2618Level(key)).toBe(r8d2618Of(key)!.level)
    const hit = Object.keys(R8D2618).find((k) => r8d2618Level(k) >= 3)!
    expect(isR8D2618(hit)).toBe(true)
    expect(isR8D2618('nope')).toBe(false)
  })

  it('r8d2618Line 含文字', () => {
    const key = Object.keys(R8D2618)[0]
    expect(r8d2618Line(key)).toContain(r8d2618Of(key)!.text)
  })
})
