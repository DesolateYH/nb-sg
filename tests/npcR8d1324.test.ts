import { describe, it, expect } from 'vitest'
import { R8D1324, r8d1324Of, r8d1324Line, r8d1324Level, isR8D1324, r8d1324Ids } from '../shared/social/npcR8d1324'

describe('NPC 细心念', () => {
  it('每人都有细心念记录', () => {
    for (const key of Object.keys(R8D1324)) {
      const v = r8d1324Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1324Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1324)[0]
    const v = r8d1324Of(key)!
    v.text = '污染'
    expect(r8d1324Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1324Of(bad)).toBeNull()
      expect(r8d1324Line(bad)).toBe('')
      expect(r8d1324Level(bad)).toBe(0)
      expect(isR8D1324(bad)).toBe(false)
    }
  })

  it('r8d1324Ids 与表键一致', () => {
    expect(r8d1324Ids()).toEqual(Object.keys(R8D1324))
  })

  it('r8d1324Level / isR8D1324 一致', () => {
    for (const key of Object.keys(R8D1324)) expect(r8d1324Level(key)).toBe(r8d1324Of(key)!.level)
    const hit = Object.keys(R8D1324).find((k) => r8d1324Level(k) >= 4)!
    expect(isR8D1324(hit)).toBe(true)
    expect(isR8D1324('nope')).toBe(false)
  })

  it('r8d1324Line 含文字', () => {
    const key = Object.keys(R8D1324)[0]
    expect(r8d1324Line(key)).toContain(r8d1324Of(key)!.text)
  })
})
