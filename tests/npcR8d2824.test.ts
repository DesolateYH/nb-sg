import { describe, it, expect } from 'vitest'
import { R8D2824, r8d2824Of, r8d2824Line, r8d2824Level, isR8D2824, r8d2824Ids } from '../shared/social/npcR8d2824'

describe('NPC 细心肃', () => {
  it('每人都有细心肃记录', () => {
    for (const key of Object.keys(R8D2824)) {
      const v = r8d2824Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2824Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2824)[0]
    const v = r8d2824Of(key)!
    v.text = '污染'
    expect(r8d2824Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2824Of(bad)).toBeNull()
      expect(r8d2824Line(bad)).toBe('')
      expect(r8d2824Level(bad)).toBe(0)
      expect(isR8D2824(bad)).toBe(false)
    }
  })

  it('r8d2824Ids 与表键一致', () => {
    expect(r8d2824Ids()).toEqual(Object.keys(R8D2824))
  })

  it('r8d2824Level / isR8D2824 一致', () => {
    for (const key of Object.keys(R8D2824)) expect(r8d2824Level(key)).toBe(r8d2824Of(key)!.level)
    const hit = Object.keys(R8D2824).find((k) => r8d2824Level(k) >= 4)!
    expect(isR8D2824(hit)).toBe(true)
    expect(isR8D2824('nope')).toBe(false)
  })

  it('r8d2824Line 含文字', () => {
    const key = Object.keys(R8D2824)[0]
    expect(r8d2824Line(key)).toContain(r8d2824Of(key)!.text)
  })
})
