import { describe, it, expect } from 'vitest'
import { R8D2375, r8d2375Of, r8d2375Line, r8d2375Level, isR8D2375, r8d2375Ids } from '../shared/social/npcR8d2375'

describe('NPC 豪放魂', () => {
  it('每人都有豪放魂记录', () => {
    for (const key of Object.keys(R8D2375)) {
      const v = r8d2375Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2375Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2375)[0]
    const v = r8d2375Of(key)!
    v.text = '污染'
    expect(r8d2375Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2375Of(bad)).toBeNull()
      expect(r8d2375Line(bad)).toBe('')
      expect(r8d2375Level(bad)).toBe(0)
      expect(isR8D2375(bad)).toBe(false)
    }
  })

  it('r8d2375Ids 与表键一致', () => {
    expect(r8d2375Ids()).toEqual(Object.keys(R8D2375))
  })

  it('r8d2375Level / isR8D2375 一致', () => {
    for (const key of Object.keys(R8D2375)) expect(r8d2375Level(key)).toBe(r8d2375Of(key)!.level)
    const hit = Object.keys(R8D2375).find((k) => r8d2375Level(k) >= 5)!
    expect(isR8D2375(hit)).toBe(true)
    expect(isR8D2375('nope')).toBe(false)
  })

  it('r8d2375Line 含文字', () => {
    const key = Object.keys(R8D2375)[0]
    expect(r8d2375Line(key)).toContain(r8d2375Of(key)!.text)
  })
})
