import { describe, it, expect } from 'vitest'
import { R8D2548, r8d2548Of, r8d2548Line, r8d2548Level, isR8D2548, r8d2548Ids } from '../shared/social/npcR8d2548'

describe('NPC 老练锐', () => {
  it('每人都有老练锐记录', () => {
    for (const key of Object.keys(R8D2548)) {
      const v = r8d2548Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2548Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2548)[0]
    const v = r8d2548Of(key)!
    v.text = '污染'
    expect(r8d2548Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2548Of(bad)).toBeNull()
      expect(r8d2548Line(bad)).toBe('')
      expect(r8d2548Level(bad)).toBe(0)
      expect(isR8D2548(bad)).toBe(false)
    }
  })

  it('r8d2548Ids 与表键一致', () => {
    expect(r8d2548Ids()).toEqual(Object.keys(R8D2548))
  })

  it('r8d2548Level / isR8D2548 一致', () => {
    for (const key of Object.keys(R8D2548)) expect(r8d2548Level(key)).toBe(r8d2548Of(key)!.level)
    const hit = Object.keys(R8D2548).find((k) => r8d2548Level(k) >= 3)!
    expect(isR8D2548(hit)).toBe(true)
    expect(isR8D2548('nope')).toBe(false)
  })

  it('r8d2548Line 含文字', () => {
    const key = Object.keys(R8D2548)[0]
    expect(r8d2548Line(key)).toContain(r8d2548Of(key)!.text)
  })
})
