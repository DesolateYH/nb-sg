import { describe, it, expect } from 'vitest'
import { R8D2475, r8d2475Of, r8d2475Line, r8d2475Level, isR8D2475, r8d2475Ids } from '../shared/social/npcR8d2475'

describe('NPC 豪放魄', () => {
  it('每人都有豪放魄记录', () => {
    for (const key of Object.keys(R8D2475)) {
      const v = r8d2475Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2475Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2475)[0]
    const v = r8d2475Of(key)!
    v.text = '污染'
    expect(r8d2475Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2475Of(bad)).toBeNull()
      expect(r8d2475Line(bad)).toBe('')
      expect(r8d2475Level(bad)).toBe(0)
      expect(isR8D2475(bad)).toBe(false)
    }
  })

  it('r8d2475Ids 与表键一致', () => {
    expect(r8d2475Ids()).toEqual(Object.keys(R8D2475))
  })

  it('r8d2475Level / isR8D2475 一致', () => {
    for (const key of Object.keys(R8D2475)) expect(r8d2475Level(key)).toBe(r8d2475Of(key)!.level)
    const hit = Object.keys(R8D2475).find((k) => r8d2475Level(k) >= 5)!
    expect(isR8D2475(hit)).toBe(true)
    expect(isR8D2475('nope')).toBe(false)
  })

  it('r8d2475Line 含文字', () => {
    const key = Object.keys(R8D2475)[0]
    expect(r8d2475Line(key)).toContain(r8d2475Of(key)!.text)
  })
})
