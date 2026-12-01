import { describe, it, expect } from 'vitest'
import { R8D2422, r8d2422Of, r8d2422Line, r8d2422Level, isR8D2422, r8d2422Ids } from '../shared/social/npcR8d2422'

describe('NPC 严谨魄', () => {
  it('每人都有严谨魄记录', () => {
    for (const key of Object.keys(R8D2422)) {
      const v = r8d2422Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2422Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2422)[0]
    const v = r8d2422Of(key)!
    v.text = '污染'
    expect(r8d2422Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2422Of(bad)).toBeNull()
      expect(r8d2422Line(bad)).toBe('')
      expect(r8d2422Level(bad)).toBe(0)
      expect(isR8D2422(bad)).toBe(false)
    }
  })

  it('r8d2422Ids 与表键一致', () => {
    expect(r8d2422Ids()).toEqual(Object.keys(R8D2422))
  })

  it('r8d2422Level / isR8D2422 一致', () => {
    for (const key of Object.keys(R8D2422)) expect(r8d2422Level(key)).toBe(r8d2422Of(key)!.level)
    const hit = Object.keys(R8D2422).find((k) => r8d2422Level(k) >= 2)!
    expect(isR8D2422(hit)).toBe(true)
    expect(isR8D2422('nope')).toBe(false)
  })

  it('r8d2422Line 含文字', () => {
    const key = Object.keys(R8D2422)[0]
    expect(r8d2422Line(key)).toContain(r8d2422Of(key)!.text)
  })
})
