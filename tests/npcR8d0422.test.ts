import { describe, it, expect } from 'vitest'
import { R8D0422, r8d0422Of, r8d0422Line, r8d0422Level, isR8D0422, r8d0422Ids } from '../shared/social/npcR8d0422'

describe('NPC 严谨气', () => {
  it('每人都有严谨气记录', () => {
    for (const key of Object.keys(R8D0422)) {
      const v = r8d0422Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0422Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0422)[0]
    const v = r8d0422Of(key)!
    v.text = '污染'
    expect(r8d0422Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0422Of(bad)).toBeNull()
      expect(r8d0422Line(bad)).toBe('')
      expect(r8d0422Level(bad)).toBe(0)
      expect(isR8D0422(bad)).toBe(false)
    }
  })

  it('r8d0422Ids 与表键一致', () => {
    expect(r8d0422Ids()).toEqual(Object.keys(R8D0422))
  })

  it('r8d0422Level / isR8D0422 一致', () => {
    for (const key of Object.keys(R8D0422)) expect(r8d0422Level(key)).toBe(r8d0422Of(key)!.level)
    const hit = Object.keys(R8D0422).find((k) => r8d0422Level(k) >= 2)!
    expect(isR8D0422(hit)).toBe(true)
    expect(isR8D0422('nope')).toBe(false)
  })

  it('r8d0422Line 含文字', () => {
    const key = Object.keys(R8D0422)[0]
    expect(r8d0422Line(key)).toContain(r8d0422Of(key)!.text)
  })
})
