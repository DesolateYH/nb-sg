import { describe, it, expect } from 'vitest'
import { R8D0618, r8d0618Of, r8d0618Line, r8d0618Level, isR8D0618, r8d0618Ids } from '../shared/social/npcR8d0618'

describe('NPC 勤勉韵', () => {
  it('每人都有勤勉韵记录', () => {
    for (const key of Object.keys(R8D0618)) {
      const v = r8d0618Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0618Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0618)[0]
    const v = r8d0618Of(key)!
    v.text = '污染'
    expect(r8d0618Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0618Of(bad)).toBeNull()
      expect(r8d0618Line(bad)).toBe('')
      expect(r8d0618Level(bad)).toBe(0)
      expect(isR8D0618(bad)).toBe(false)
    }
  })

  it('r8d0618Ids 与表键一致', () => {
    expect(r8d0618Ids()).toEqual(Object.keys(R8D0618))
  })

  it('r8d0618Level / isR8D0618 一致', () => {
    for (const key of Object.keys(R8D0618)) expect(r8d0618Level(key)).toBe(r8d0618Of(key)!.level)
    const hit = Object.keys(R8D0618).find((k) => r8d0618Level(k) >= 3)!
    expect(isR8D0618(hit)).toBe(true)
    expect(isR8D0618('nope')).toBe(false)
  })

  it('r8d0618Line 含文字', () => {
    const key = Object.keys(R8D0618)[0]
    expect(r8d0618Line(key)).toContain(r8d0618Of(key)!.text)
  })
})
