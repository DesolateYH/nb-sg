import { describe, it, expect } from 'vitest'
import { R8D1083, r8d1083Of, r8d1083Line, r8d1083Level, isR8D1083, r8d1083Ids } from '../shared/social/npcR8d1083'

describe('NPC 勤俭志', () => {
  it('每人都有勤俭志记录', () => {
    for (const key of Object.keys(R8D1083)) {
      const v = r8d1083Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1083Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1083)[0]
    const v = r8d1083Of(key)!
    v.text = '污染'
    expect(r8d1083Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1083Of(bad)).toBeNull()
      expect(r8d1083Line(bad)).toBe('')
      expect(r8d1083Level(bad)).toBe(0)
      expect(isR8D1083(bad)).toBe(false)
    }
  })

  it('r8d1083Ids 与表键一致', () => {
    expect(r8d1083Ids()).toEqual(Object.keys(R8D1083))
  })

  it('r8d1083Level / isR8D1083 一致', () => {
    for (const key of Object.keys(R8D1083)) expect(r8d1083Level(key)).toBe(r8d1083Of(key)!.level)
    const hit = Object.keys(R8D1083).find((k) => r8d1083Level(k) >= 3)!
    expect(isR8D1083(hit)).toBe(true)
    expect(isR8D1083('nope')).toBe(false)
  })

  it('r8d1083Line 含文字', () => {
    const key = Object.keys(R8D1083)[0]
    expect(r8d1083Line(key)).toContain(r8d1083Of(key)!.text)
  })
})
