import { describe, it, expect } from 'vitest'
import { R8D2235, r8d2235Of, r8d2235Line, r8d2235Level, isR8D2235, r8d2235Ids } from '../shared/social/npcR8d2235'

describe('NPC 豁达态', () => {
  it('每人都有豁达态记录', () => {
    for (const key of Object.keys(R8D2235)) {
      const v = r8d2235Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2235Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2235)[0]
    const v = r8d2235Of(key)!
    v.text = '污染'
    expect(r8d2235Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2235Of(bad)).toBeNull()
      expect(r8d2235Line(bad)).toBe('')
      expect(r8d2235Level(bad)).toBe(0)
      expect(isR8D2235(bad)).toBe(false)
    }
  })

  it('r8d2235Ids 与表键一致', () => {
    expect(r8d2235Ids()).toEqual(Object.keys(R8D2235))
  })

  it('r8d2235Level / isR8D2235 一致', () => {
    for (const key of Object.keys(R8D2235)) expect(r8d2235Level(key)).toBe(r8d2235Of(key)!.level)
    const hit = Object.keys(R8D2235).find((k) => r8d2235Level(k) >= 5)!
    expect(isR8D2235(hit)).toBe(true)
    expect(isR8D2235('nope')).toBe(false)
  })

  it('r8d2235Line 含文字', () => {
    const key = Object.keys(R8D2235)[0]
    expect(r8d2235Line(key)).toContain(r8d2235Of(key)!.text)
  })
})
