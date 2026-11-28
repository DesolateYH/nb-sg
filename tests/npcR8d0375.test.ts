import { describe, it, expect } from 'vitest'
import { R8D0375, r8d0375Of, r8d0375Line, r8d0375Level, isR8D0375, r8d0375Ids } from '../shared/social/npcR8d0375'

describe('NPC 豪放心', () => {
  it('每人都有豪放心记录', () => {
    for (const key of Object.keys(R8D0375)) {
      const v = r8d0375Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0375Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0375)[0]
    const v = r8d0375Of(key)!
    v.text = '污染'
    expect(r8d0375Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0375Of(bad)).toBeNull()
      expect(r8d0375Line(bad)).toBe('')
      expect(r8d0375Level(bad)).toBe(0)
      expect(isR8D0375(bad)).toBe(false)
    }
  })

  it('r8d0375Ids 与表键一致', () => {
    expect(r8d0375Ids()).toEqual(Object.keys(R8D0375))
  })

  it('r8d0375Level / isR8D0375 一致', () => {
    for (const key of Object.keys(R8D0375)) expect(r8d0375Level(key)).toBe(r8d0375Of(key)!.level)
    const hit = Object.keys(R8D0375).find((k) => r8d0375Level(k) >= 5)!
    expect(isR8D0375(hit)).toBe(true)
    expect(isR8D0375('nope')).toBe(false)
  })

  it('r8d0375Line 含文字', () => {
    const key = Object.keys(R8D0375)[0]
    expect(r8d0375Line(key)).toContain(r8d0375Of(key)!.text)
  })
})
