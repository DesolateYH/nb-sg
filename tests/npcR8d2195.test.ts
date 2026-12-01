import { describe, it, expect } from 'vitest'
import { R8D2195, r8d2195Of, r8d2195Line, r8d2195Level, isR8D2195, r8d2195Ids } from '../shared/social/npcR8d2195'

describe('NPC 大方姿', () => {
  it('每人都有大方姿记录', () => {
    for (const key of Object.keys(R8D2195)) {
      const v = r8d2195Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2195Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2195)[0]
    const v = r8d2195Of(key)!
    v.text = '污染'
    expect(r8d2195Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2195Of(bad)).toBeNull()
      expect(r8d2195Line(bad)).toBe('')
      expect(r8d2195Level(bad)).toBe(0)
      expect(isR8D2195(bad)).toBe(false)
    }
  })

  it('r8d2195Ids 与表键一致', () => {
    expect(r8d2195Ids()).toEqual(Object.keys(R8D2195))
  })

  it('r8d2195Level / isR8D2195 一致', () => {
    for (const key of Object.keys(R8D2195)) expect(r8d2195Level(key)).toBe(r8d2195Of(key)!.level)
    const hit = Object.keys(R8D2195).find((k) => r8d2195Level(k) >= 5)!
    expect(isR8D2195(hit)).toBe(true)
    expect(isR8D2195('nope')).toBe(false)
  })

  it('r8d2195Line 含文字', () => {
    const key = Object.keys(R8D2195)[0]
    expect(r8d2195Line(key)).toContain(r8d2195Of(key)!.text)
  })
})
