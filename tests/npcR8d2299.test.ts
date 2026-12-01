import { describe, it, expect } from 'vitest'
import { R8D2299, r8d2299Of, r8d2299Line, r8d2299Level, isR8D2299, r8d2299Ids } from '../shared/social/npcR8d2299'

describe('NPC 机智态', () => {
  it('每人都有机智态记录', () => {
    for (const key of Object.keys(R8D2299)) {
      const v = r8d2299Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2299Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2299)[0]
    const v = r8d2299Of(key)!
    v.text = '污染'
    expect(r8d2299Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2299Of(bad)).toBeNull()
      expect(r8d2299Line(bad)).toBe('')
      expect(r8d2299Level(bad)).toBe(0)
      expect(isR8D2299(bad)).toBe(false)
    }
  })

  it('r8d2299Ids 与表键一致', () => {
    expect(r8d2299Ids()).toEqual(Object.keys(R8D2299))
  })

  it('r8d2299Level / isR8D2299 一致', () => {
    for (const key of Object.keys(R8D2299)) expect(r8d2299Level(key)).toBe(r8d2299Of(key)!.level)
    const hit = Object.keys(R8D2299).find((k) => r8d2299Level(k) >= 4)!
    expect(isR8D2299(hit)).toBe(true)
    expect(isR8D2299('nope')).toBe(false)
  })

  it('r8d2299Line 含文字', () => {
    const key = Object.keys(R8D2299)[0]
    expect(r8d2299Line(key)).toContain(r8d2299Of(key)!.text)
  })
})
