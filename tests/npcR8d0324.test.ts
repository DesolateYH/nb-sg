import { describe, it, expect } from 'vitest'
import { R8D0324, r8d0324Of, r8d0324Line, r8d0324Level, isR8D0324, r8d0324Ids } from '../shared/social/npcR8d0324'

describe('NPC 细心心', () => {
  it('每人都有细心心记录', () => {
    for (const key of Object.keys(R8D0324)) {
      const v = r8d0324Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0324Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0324)[0]
    const v = r8d0324Of(key)!
    v.text = '污染'
    expect(r8d0324Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0324Of(bad)).toBeNull()
      expect(r8d0324Line(bad)).toBe('')
      expect(r8d0324Level(bad)).toBe(0)
      expect(isR8D0324(bad)).toBe(false)
    }
  })

  it('r8d0324Ids 与表键一致', () => {
    expect(r8d0324Ids()).toEqual(Object.keys(R8D0324))
  })

  it('r8d0324Level / isR8D0324 一致', () => {
    for (const key of Object.keys(R8D0324)) expect(r8d0324Level(key)).toBe(r8d0324Of(key)!.level)
    const hit = Object.keys(R8D0324).find((k) => r8d0324Level(k) >= 4)!
    expect(isR8D0324(hit)).toBe(true)
    expect(isR8D0324('nope')).toBe(false)
  })

  it('r8d0324Line 含文字', () => {
    const key = Object.keys(R8D0324)[0]
    expect(r8d0324Line(key)).toContain(r8d0324Of(key)!.text)
  })
})
