import { describe, it, expect } from 'vitest'
import { R8D1791, r8d1791Of, r8d1791Line, r8d1791Level, isR8D1791, r8d1791Ids } from '../shared/social/npcR8d1791'

describe('NPC 负责品', () => {
  it('每人都有负责品记录', () => {
    for (const key of Object.keys(R8D1791)) {
      const v = r8d1791Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1791Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1791)[0]
    const v = r8d1791Of(key)!
    v.text = '污染'
    expect(r8d1791Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1791Of(bad)).toBeNull()
      expect(r8d1791Line(bad)).toBe('')
      expect(r8d1791Level(bad)).toBe(0)
      expect(isR8D1791(bad)).toBe(false)
    }
  })

  it('r8d1791Ids 与表键一致', () => {
    expect(r8d1791Ids()).toEqual(Object.keys(R8D1791))
  })

  it('r8d1791Level / isR8D1791 一致', () => {
    for (const key of Object.keys(R8D1791)) expect(r8d1791Level(key)).toBe(r8d1791Of(key)!.level)
    const hit = Object.keys(R8D1791).find((k) => r8d1791Level(k) >= 1)!
    expect(isR8D1791(hit)).toBe(true)
    expect(isR8D1791('nope')).toBe(false)
  })

  it('r8d1791Line 含文字', () => {
    const key = Object.keys(R8D1791)[0]
    expect(r8d1791Line(key)).toContain(r8d1791Of(key)!.text)
  })
})
