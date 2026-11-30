import { describe, it, expect } from 'vitest'
import { R8D1548, r8d1548Of, r8d1548Line, r8d1548Level, isR8D1548, r8d1548Ids } from '../shared/social/npcR8d1548'

describe('NPC 老练见', () => {
  it('每人都有老练见记录', () => {
    for (const key of Object.keys(R8D1548)) {
      const v = r8d1548Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1548Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1548)[0]
    const v = r8d1548Of(key)!
    v.text = '污染'
    expect(r8d1548Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1548Of(bad)).toBeNull()
      expect(r8d1548Line(bad)).toBe('')
      expect(r8d1548Level(bad)).toBe(0)
      expect(isR8D1548(bad)).toBe(false)
    }
  })

  it('r8d1548Ids 与表键一致', () => {
    expect(r8d1548Ids()).toEqual(Object.keys(R8D1548))
  })

  it('r8d1548Level / isR8D1548 一致', () => {
    for (const key of Object.keys(R8D1548)) expect(r8d1548Level(key)).toBe(r8d1548Of(key)!.level)
    const hit = Object.keys(R8D1548).find((k) => r8d1548Level(k) >= 3)!
    expect(isR8D1548(hit)).toBe(true)
    expect(isR8D1548('nope')).toBe(false)
  })

  it('r8d1548Line 含文字', () => {
    const key = Object.keys(R8D1548)[0]
    expect(r8d1548Line(key)).toContain(r8d1548Of(key)!.text)
  })
})
