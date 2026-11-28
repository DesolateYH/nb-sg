import { describe, it, expect } from 'vitest'
import { R8D0083, r8d0083Of, r8d0083Line, r8d0083Level, isR8D0083, r8d0083Ids } from '../shared/social/npcR8d0083'

describe('NPC 勤俭度', () => {
  it('每人都有勤俭度记录', () => {
    for (const key of Object.keys(R8D0083)) {
      const v = r8d0083Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0083Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0083)[0]
    const v = r8d0083Of(key)!
    v.text = '污染'
    expect(r8d0083Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0083Of(bad)).toBeNull()
      expect(r8d0083Line(bad)).toBe('')
      expect(r8d0083Level(bad)).toBe(0)
      expect(isR8D0083(bad)).toBe(false)
    }
  })

  it('r8d0083Ids 与表键一致', () => {
    expect(r8d0083Ids()).toEqual(Object.keys(R8D0083))
  })

  it('r8d0083Level / isR8D0083 一致', () => {
    for (const key of Object.keys(R8D0083)) expect(r8d0083Level(key)).toBe(r8d0083Of(key)!.level)
    const hit = Object.keys(R8D0083).find((k) => r8d0083Level(k) >= 3)!
    expect(isR8D0083(hit)).toBe(true)
    expect(isR8D0083('nope')).toBe(false)
  })

  it('r8d0083Line 含文字', () => {
    const key = Object.keys(R8D0083)[0]
    expect(r8d0083Line(key)).toContain(r8d0083Of(key)!.text)
  })
})
