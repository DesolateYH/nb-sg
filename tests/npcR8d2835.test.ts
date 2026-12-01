import { describe, it, expect } from 'vitest'
import { R8D2835, r8d2835Of, r8d2835Line, r8d2835Level, isR8D2835, r8d2835Ids } from '../shared/social/npcR8d2835'

describe('NPC 豁达肃', () => {
  it('每人都有豁达肃记录', () => {
    for (const key of Object.keys(R8D2835)) {
      const v = r8d2835Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2835Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2835)[0]
    const v = r8d2835Of(key)!
    v.text = '污染'
    expect(r8d2835Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2835Of(bad)).toBeNull()
      expect(r8d2835Line(bad)).toBe('')
      expect(r8d2835Level(bad)).toBe(0)
      expect(isR8D2835(bad)).toBe(false)
    }
  })

  it('r8d2835Ids 与表键一致', () => {
    expect(r8d2835Ids()).toEqual(Object.keys(R8D2835))
  })

  it('r8d2835Level / isR8D2835 一致', () => {
    for (const key of Object.keys(R8D2835)) expect(r8d2835Level(key)).toBe(r8d2835Of(key)!.level)
    const hit = Object.keys(R8D2835).find((k) => r8d2835Level(k) >= 5)!
    expect(isR8D2835(hit)).toBe(true)
    expect(isR8D2835('nope')).toBe(false)
  })

  it('r8d2835Line 含文字', () => {
    const key = Object.keys(R8D2835)[0]
    expect(r8d2835Line(key)).toContain(r8d2835Of(key)!.text)
  })
})
