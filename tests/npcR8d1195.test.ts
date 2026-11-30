import { describe, it, expect } from 'vitest'
import { R8D1195, r8d1195Of, r8d1195Line, r8d1195Level, isR8D1195, r8d1195Ids } from '../shared/social/npcR8d1195'

describe('NPC 大方情', () => {
  it('每人都有大方情记录', () => {
    for (const key of Object.keys(R8D1195)) {
      const v = r8d1195Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1195Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1195)[0]
    const v = r8d1195Of(key)!
    v.text = '污染'
    expect(r8d1195Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1195Of(bad)).toBeNull()
      expect(r8d1195Line(bad)).toBe('')
      expect(r8d1195Level(bad)).toBe(0)
      expect(isR8D1195(bad)).toBe(false)
    }
  })

  it('r8d1195Ids 与表键一致', () => {
    expect(r8d1195Ids()).toEqual(Object.keys(R8D1195))
  })

  it('r8d1195Level / isR8D1195 一致', () => {
    for (const key of Object.keys(R8D1195)) expect(r8d1195Level(key)).toBe(r8d1195Of(key)!.level)
    const hit = Object.keys(R8D1195).find((k) => r8d1195Level(k) >= 5)!
    expect(isR8D1195(hit)).toBe(true)
    expect(isR8D1195('nope')).toBe(false)
  })

  it('r8d1195Line 含文字', () => {
    const key = Object.keys(R8D1195)[0]
    expect(r8d1195Line(key)).toContain(r8d1195Of(key)!.text)
  })
})
