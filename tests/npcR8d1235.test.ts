import { describe, it, expect } from 'vitest'
import { R8D1235, r8d1235Of, r8d1235Line, r8d1235Level, isR8D1235, r8d1235Ids } from '../shared/social/npcR8d1235'

describe('NPC 豁达意', () => {
  it('每人都有豁达意记录', () => {
    for (const key of Object.keys(R8D1235)) {
      const v = r8d1235Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1235Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1235)[0]
    const v = r8d1235Of(key)!
    v.text = '污染'
    expect(r8d1235Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1235Of(bad)).toBeNull()
      expect(r8d1235Line(bad)).toBe('')
      expect(r8d1235Level(bad)).toBe(0)
      expect(isR8D1235(bad)).toBe(false)
    }
  })

  it('r8d1235Ids 与表键一致', () => {
    expect(r8d1235Ids()).toEqual(Object.keys(R8D1235))
  })

  it('r8d1235Level / isR8D1235 一致', () => {
    for (const key of Object.keys(R8D1235)) expect(r8d1235Level(key)).toBe(r8d1235Of(key)!.level)
    const hit = Object.keys(R8D1235).find((k) => r8d1235Level(k) >= 5)!
    expect(isR8D1235(hit)).toBe(true)
    expect(isR8D1235('nope')).toBe(false)
  })

  it('r8d1235Line 含文字', () => {
    const key = Object.keys(R8D1235)[0]
    expect(r8d1235Line(key)).toContain(r8d1235Of(key)!.text)
  })
})
