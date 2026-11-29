import { describe, it, expect } from 'vitest'
import { R8D0824, r8d0824Of, r8d0824Line, r8d0824Level, isR8D0824, r8d0824Ids } from '../shared/social/npcR8d0824'

describe('NPC 细心胆', () => {
  it('每人都有细心胆记录', () => {
    for (const key of Object.keys(R8D0824)) {
      const v = r8d0824Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0824Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0824)[0]
    const v = r8d0824Of(key)!
    v.text = '污染'
    expect(r8d0824Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0824Of(bad)).toBeNull()
      expect(r8d0824Line(bad)).toBe('')
      expect(r8d0824Level(bad)).toBe(0)
      expect(isR8D0824(bad)).toBe(false)
    }
  })

  it('r8d0824Ids 与表键一致', () => {
    expect(r8d0824Ids()).toEqual(Object.keys(R8D0824))
  })

  it('r8d0824Level / isR8D0824 一致', () => {
    for (const key of Object.keys(R8D0824)) expect(r8d0824Level(key)).toBe(r8d0824Of(key)!.level)
    const hit = Object.keys(R8D0824).find((k) => r8d0824Level(k) >= 4)!
    expect(isR8D0824(hit)).toBe(true)
    expect(isR8D0824('nope')).toBe(false)
  })

  it('r8d0824Line 含文字', () => {
    const key = Object.keys(R8D0824)[0]
    expect(r8d0824Line(key)).toContain(r8d0824Of(key)!.text)
  })
})
