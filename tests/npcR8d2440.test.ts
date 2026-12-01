import { describe, it, expect } from 'vitest'
import { R8D2440, r8d2440Of, r8d2440Line, r8d2440Level, isR8D2440, r8d2440Ids } from '../shared/social/npcR8d2440'

describe('NPC 亲切魄', () => {
  it('每人都有亲切魄记录', () => {
    for (const key of Object.keys(R8D2440)) {
      const v = r8d2440Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2440Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2440)[0]
    const v = r8d2440Of(key)!
    v.text = '污染'
    expect(r8d2440Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2440Of(bad)).toBeNull()
      expect(r8d2440Line(bad)).toBe('')
      expect(r8d2440Level(bad)).toBe(0)
      expect(isR8D2440(bad)).toBe(false)
    }
  })

  it('r8d2440Ids 与表键一致', () => {
    expect(r8d2440Ids()).toEqual(Object.keys(R8D2440))
  })

  it('r8d2440Level / isR8D2440 一致', () => {
    for (const key of Object.keys(R8D2440)) expect(r8d2440Level(key)).toBe(r8d2440Of(key)!.level)
    const hit = Object.keys(R8D2440).find((k) => r8d2440Level(k) >= 5)!
    expect(isR8D2440(hit)).toBe(true)
    expect(isR8D2440('nope')).toBe(false)
  })

  it('r8d2440Line 含文字', () => {
    const key = Object.keys(R8D2440)[0]
    expect(r8d2440Line(key)).toContain(r8d2440Of(key)!.text)
  })
})
