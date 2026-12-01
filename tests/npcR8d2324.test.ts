import { describe, it, expect } from 'vitest'
import { R8D2324, r8d2324Of, r8d2324Line, r8d2324Level, isR8D2324, r8d2324Ids } from '../shared/social/npcR8d2324'

describe('NPC 细心魂', () => {
  it('每人都有细心魂记录', () => {
    for (const key of Object.keys(R8D2324)) {
      const v = r8d2324Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2324Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2324)[0]
    const v = r8d2324Of(key)!
    v.text = '污染'
    expect(r8d2324Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2324Of(bad)).toBeNull()
      expect(r8d2324Line(bad)).toBe('')
      expect(r8d2324Level(bad)).toBe(0)
      expect(isR8D2324(bad)).toBe(false)
    }
  })

  it('r8d2324Ids 与表键一致', () => {
    expect(r8d2324Ids()).toEqual(Object.keys(R8D2324))
  })

  it('r8d2324Level / isR8D2324 一致', () => {
    for (const key of Object.keys(R8D2324)) expect(r8d2324Level(key)).toBe(r8d2324Of(key)!.level)
    const hit = Object.keys(R8D2324).find((k) => r8d2324Level(k) >= 4)!
    expect(isR8D2324(hit)).toBe(true)
    expect(isR8D2324('nope')).toBe(false)
  })

  it('r8d2324Line 含文字', () => {
    const key = Object.keys(R8D2324)[0]
    expect(r8d2324Line(key)).toContain(r8d2324Of(key)!.text)
  })
})
