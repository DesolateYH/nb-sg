import { describe, it, expect } from 'vitest'
import { R8D1375, r8d1375Of, r8d1375Line, r8d1375Level, isR8D1375, r8d1375Ids } from '../shared/social/npcR8d1375'

describe('NPC 豪放念', () => {
  it('每人都有豪放念记录', () => {
    for (const key of Object.keys(R8D1375)) {
      const v = r8d1375Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1375Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1375)[0]
    const v = r8d1375Of(key)!
    v.text = '污染'
    expect(r8d1375Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1375Of(bad)).toBeNull()
      expect(r8d1375Line(bad)).toBe('')
      expect(r8d1375Level(bad)).toBe(0)
      expect(isR8D1375(bad)).toBe(false)
    }
  })

  it('r8d1375Ids 与表键一致', () => {
    expect(r8d1375Ids()).toEqual(Object.keys(R8D1375))
  })

  it('r8d1375Level / isR8D1375 一致', () => {
    for (const key of Object.keys(R8D1375)) expect(r8d1375Level(key)).toBe(r8d1375Of(key)!.level)
    const hit = Object.keys(R8D1375).find((k) => r8d1375Level(k) >= 5)!
    expect(isR8D1375(hit)).toBe(true)
    expect(isR8D1375('nope')).toBe(false)
  })

  it('r8d1375Line 含文字', () => {
    const key = Object.keys(R8D1375)[0]
    expect(r8d1375Line(key)).toContain(r8d1375Of(key)!.text)
  })
})
