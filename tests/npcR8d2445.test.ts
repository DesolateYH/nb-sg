import { describe, it, expect } from 'vitest'
import { R8D2445, r8d2445Of, r8d2445Line, r8d2445Level, isR8D2445, r8d2445Ids } from '../shared/social/npcR8d2445'

describe('NPC 警觉魄', () => {
  it('每人都有警觉魄记录', () => {
    for (const key of Object.keys(R8D2445)) {
      const v = r8d2445Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2445Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2445)[0]
    const v = r8d2445Of(key)!
    v.text = '污染'
    expect(r8d2445Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2445Of(bad)).toBeNull()
      expect(r8d2445Line(bad)).toBe('')
      expect(r8d2445Level(bad)).toBe(0)
      expect(isR8D2445(bad)).toBe(false)
    }
  })

  it('r8d2445Ids 与表键一致', () => {
    expect(r8d2445Ids()).toEqual(Object.keys(R8D2445))
  })

  it('r8d2445Level / isR8D2445 一致', () => {
    for (const key of Object.keys(R8D2445)) expect(r8d2445Level(key)).toBe(r8d2445Of(key)!.level)
    const hit = Object.keys(R8D2445).find((k) => r8d2445Level(k) >= 5)!
    expect(isR8D2445(hit)).toBe(true)
    expect(isR8D2445('nope')).toBe(false)
  })

  it('r8d2445Line 含文字', () => {
    const key = Object.keys(R8D2445)[0]
    expect(r8d2445Line(key)).toContain(r8d2445Of(key)!.text)
  })
})
