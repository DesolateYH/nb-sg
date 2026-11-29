import { describe, it, expect } from 'vitest'
import { R8D0791, r8d0791Of, r8d0791Line, r8d0791Level, isR8D0791, r8d0791Ids } from '../shared/social/npcR8d0791'

describe('NPC 负责骨', () => {
  it('每人都有负责骨记录', () => {
    for (const key of Object.keys(R8D0791)) {
      const v = r8d0791Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0791Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0791)[0]
    const v = r8d0791Of(key)!
    v.text = '污染'
    expect(r8d0791Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0791Of(bad)).toBeNull()
      expect(r8d0791Line(bad)).toBe('')
      expect(r8d0791Level(bad)).toBe(0)
      expect(isR8D0791(bad)).toBe(false)
    }
  })

  it('r8d0791Ids 与表键一致', () => {
    expect(r8d0791Ids()).toEqual(Object.keys(R8D0791))
  })

  it('r8d0791Level / isR8D0791 一致', () => {
    for (const key of Object.keys(R8D0791)) expect(r8d0791Level(key)).toBe(r8d0791Of(key)!.level)
    const hit = Object.keys(R8D0791).find((k) => r8d0791Level(k) >= 1)!
    expect(isR8D0791(hit)).toBe(true)
    expect(isR8D0791('nope')).toBe(false)
  })

  it('r8d0791Line 含文字', () => {
    const key = Object.keys(R8D0791)[0]
    expect(r8d0791Line(key)).toContain(r8d0791Of(key)!.text)
  })
})
