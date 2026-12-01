import { describe, it, expect } from 'vitest'
import { R8D2469, r8d2469Of, r8d2469Line, r8d2469Level, isR8D2469, r8d2469Ids } from '../shared/social/npcR8d2469'

describe('NPC 英勇魄', () => {
  it('每人都有英勇魄记录', () => {
    for (const key of Object.keys(R8D2469)) {
      const v = r8d2469Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2469Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2469)[0]
    const v = r8d2469Of(key)!
    v.text = '污染'
    expect(r8d2469Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2469Of(bad)).toBeNull()
      expect(r8d2469Line(bad)).toBe('')
      expect(r8d2469Level(bad)).toBe(0)
      expect(isR8D2469(bad)).toBe(false)
    }
  })

  it('r8d2469Ids 与表键一致', () => {
    expect(r8d2469Ids()).toEqual(Object.keys(R8D2469))
  })

  it('r8d2469Level / isR8D2469 一致', () => {
    for (const key of Object.keys(R8D2469)) expect(r8d2469Level(key)).toBe(r8d2469Of(key)!.level)
    const hit = Object.keys(R8D2469).find((k) => r8d2469Level(k) >= 4)!
    expect(isR8D2469(hit)).toBe(true)
    expect(isR8D2469('nope')).toBe(false)
  })

  it('r8d2469Line 含文字', () => {
    const key = Object.keys(R8D2469)[0]
    expect(r8d2469Line(key)).toContain(r8d2469Of(key)!.text)
  })
})
