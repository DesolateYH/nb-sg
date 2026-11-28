import { describe, it, expect } from 'vitest'
import { R8D0548, r8d0548Of, r8d0548Line, r8d0548Level, isR8D0548, r8d0548Ids } from '../shared/social/npcR8d0548'

describe('NPC 老练神', () => {
  it('每人都有老练神记录', () => {
    for (const key of Object.keys(R8D0548)) {
      const v = r8d0548Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0548Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0548)[0]
    const v = r8d0548Of(key)!
    v.text = '污染'
    expect(r8d0548Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0548Of(bad)).toBeNull()
      expect(r8d0548Line(bad)).toBe('')
      expect(r8d0548Level(bad)).toBe(0)
      expect(isR8D0548(bad)).toBe(false)
    }
  })

  it('r8d0548Ids 与表键一致', () => {
    expect(r8d0548Ids()).toEqual(Object.keys(R8D0548))
  })

  it('r8d0548Level / isR8D0548 一致', () => {
    for (const key of Object.keys(R8D0548)) expect(r8d0548Level(key)).toBe(r8d0548Of(key)!.level)
    const hit = Object.keys(R8D0548).find((k) => r8d0548Level(k) >= 3)!
    expect(isR8D0548(hit)).toBe(true)
    expect(isR8D0548('nope')).toBe(false)
  })

  it('r8d0548Line 含文字', () => {
    const key = Object.keys(R8D0548)[0]
    expect(r8d0548Line(key)).toContain(r8d0548Of(key)!.text)
  })
})
