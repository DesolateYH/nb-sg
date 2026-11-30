import { describe, it, expect } from 'vitest'
import { R8D2015, r8d2015Of, r8d2015Line, r8d2015Level, isR8D2015, r8d2015Ids } from '../shared/social/npcR8d2015'

describe('NPC 刚强风', () => {
  it('每人都有刚强风记录', () => {
    for (const key of Object.keys(R8D2015)) {
      const v = r8d2015Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2015Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2015)[0]
    const v = r8d2015Of(key)!
    v.text = '污染'
    expect(r8d2015Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2015Of(bad)).toBeNull()
      expect(r8d2015Line(bad)).toBe('')
      expect(r8d2015Level(bad)).toBe(0)
      expect(isR8D2015(bad)).toBe(false)
    }
  })

  it('r8d2015Ids 与表键一致', () => {
    expect(r8d2015Ids()).toEqual(Object.keys(R8D2015))
  })

  it('r8d2015Level / isR8D2015 一致', () => {
    for (const key of Object.keys(R8D2015)) expect(r8d2015Level(key)).toBe(r8d2015Of(key)!.level)
    const hit = Object.keys(R8D2015).find((k) => r8d2015Level(k) >= 5)!
    expect(isR8D2015(hit)).toBe(true)
    expect(isR8D2015('nope')).toBe(false)
  })

  it('r8d2015Line 含文字', () => {
    const key = Object.keys(R8D2015)[0]
    expect(r8d2015Line(key)).toContain(r8d2015Of(key)!.text)
  })
})
