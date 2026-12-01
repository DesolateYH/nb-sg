import { describe, it, expect } from 'vitest'
import { R8D2436, r8d2436Of, r8d2436Line, r8d2436Level, isR8D2436, r8d2436Ids } from '../shared/social/npcR8d2436'

describe('NPC 大度魄', () => {
  it('每人都有大度魄记录', () => {
    for (const key of Object.keys(R8D2436)) {
      const v = r8d2436Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2436Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2436)[0]
    const v = r8d2436Of(key)!
    v.text = '污染'
    expect(r8d2436Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2436Of(bad)).toBeNull()
      expect(r8d2436Line(bad)).toBe('')
      expect(r8d2436Level(bad)).toBe(0)
      expect(isR8D2436(bad)).toBe(false)
    }
  })

  it('r8d2436Ids 与表键一致', () => {
    expect(r8d2436Ids()).toEqual(Object.keys(R8D2436))
  })

  it('r8d2436Level / isR8D2436 一致', () => {
    for (const key of Object.keys(R8D2436)) expect(r8d2436Level(key)).toBe(r8d2436Of(key)!.level)
    const hit = Object.keys(R8D2436).find((k) => r8d2436Level(k) >= 1)!
    expect(isR8D2436(hit)).toBe(true)
    expect(isR8D2436('nope')).toBe(false)
  })

  it('r8d2436Line 含文字', () => {
    const key = Object.keys(R8D2436)[0]
    expect(r8d2436Line(key)).toContain(r8d2436Of(key)!.text)
  })
})
