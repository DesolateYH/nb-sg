import { describe, it, expect } from 'vitest'
import { R8D1422, r8d1422Of, r8d1422Line, r8d1422Level, isR8D1422, r8d1422Ids } from '../shared/social/npcR8d1422'

describe('NPC 严谨思', () => {
  it('每人都有严谨思记录', () => {
    for (const key of Object.keys(R8D1422)) {
      const v = r8d1422Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1422Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1422)[0]
    const v = r8d1422Of(key)!
    v.text = '污染'
    expect(r8d1422Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1422Of(bad)).toBeNull()
      expect(r8d1422Line(bad)).toBe('')
      expect(r8d1422Level(bad)).toBe(0)
      expect(isR8D1422(bad)).toBe(false)
    }
  })

  it('r8d1422Ids 与表键一致', () => {
    expect(r8d1422Ids()).toEqual(Object.keys(R8D1422))
  })

  it('r8d1422Level / isR8D1422 一致', () => {
    for (const key of Object.keys(R8D1422)) expect(r8d1422Level(key)).toBe(r8d1422Of(key)!.level)
    const hit = Object.keys(R8D1422).find((k) => r8d1422Level(k) >= 2)!
    expect(isR8D1422(hit)).toBe(true)
    expect(isR8D1422('nope')).toBe(false)
  })

  it('r8d1422Line 含文字', () => {
    const key = Object.keys(R8D1422)[0]
    expect(r8d1422Line(key)).toContain(r8d1422Of(key)!.text)
  })
})
