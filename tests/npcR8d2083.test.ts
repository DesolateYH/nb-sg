import { describe, it, expect } from 'vitest'
import { R8D2083, r8d2083Of, r8d2083Line, r8d2083Level, isR8D2083, r8d2083Ids } from '../shared/social/npcR8d2083'

describe('NPC 勤俭风', () => {
  it('每人都有勤俭风记录', () => {
    for (const key of Object.keys(R8D2083)) {
      const v = r8d2083Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2083Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2083)[0]
    const v = r8d2083Of(key)!
    v.text = '污染'
    expect(r8d2083Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2083Of(bad)).toBeNull()
      expect(r8d2083Line(bad)).toBe('')
      expect(r8d2083Level(bad)).toBe(0)
      expect(isR8D2083(bad)).toBe(false)
    }
  })

  it('r8d2083Ids 与表键一致', () => {
    expect(r8d2083Ids()).toEqual(Object.keys(R8D2083))
  })

  it('r8d2083Level / isR8D2083 一致', () => {
    for (const key of Object.keys(R8D2083)) expect(r8d2083Level(key)).toBe(r8d2083Of(key)!.level)
    const hit = Object.keys(R8D2083).find((k) => r8d2083Level(k) >= 3)!
    expect(isR8D2083(hit)).toBe(true)
    expect(isR8D2083('nope')).toBe(false)
  })

  it('r8d2083Line 含文字', () => {
    const key = Object.keys(R8D2083)[0]
    expect(r8d2083Line(key)).toContain(r8d2083Of(key)!.text)
  })
})
