import { describe, it, expect } from 'vitest'
import { R8D0195, r8d0195Of, r8d0195Line, r8d0195Level, isR8D0195, r8d0195Ids } from '../shared/social/npcR8d0195'

describe('NPC 大方感', () => {
  it('每人都有大方感记录', () => {
    for (const key of Object.keys(R8D0195)) {
      const v = r8d0195Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0195Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0195)[0]
    const v = r8d0195Of(key)!
    v.text = '污染'
    expect(r8d0195Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0195Of(bad)).toBeNull()
      expect(r8d0195Line(bad)).toBe('')
      expect(r8d0195Level(bad)).toBe(0)
      expect(isR8D0195(bad)).toBe(false)
    }
  })

  it('r8d0195Ids 与表键一致', () => {
    expect(r8d0195Ids()).toEqual(Object.keys(R8D0195))
  })

  it('r8d0195Level / isR8D0195 一致', () => {
    for (const key of Object.keys(R8D0195)) expect(r8d0195Level(key)).toBe(r8d0195Of(key)!.level)
    const hit = Object.keys(R8D0195).find((k) => r8d0195Level(k) >= 5)!
    expect(isR8D0195(hit)).toBe(true)
    expect(isR8D0195('nope')).toBe(false)
  })

  it('r8d0195Line 含文字', () => {
    const key = Object.keys(R8D0195)[0]
    expect(r8d0195Line(key)).toContain(r8d0195Of(key)!.text)
  })
})
