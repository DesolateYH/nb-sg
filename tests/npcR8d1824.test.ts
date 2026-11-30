import { describe, it, expect } from 'vitest'
import { R8D1824, r8d1824Of, r8d1824Line, r8d1824Level, isR8D1824, r8d1824Ids } from '../shared/social/npcR8d1824'

describe('NPC 细心格', () => {
  it('每人都有细心格记录', () => {
    for (const key of Object.keys(R8D1824)) {
      const v = r8d1824Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1824Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1824)[0]
    const v = r8d1824Of(key)!
    v.text = '污染'
    expect(r8d1824Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1824Of(bad)).toBeNull()
      expect(r8d1824Line(bad)).toBe('')
      expect(r8d1824Level(bad)).toBe(0)
      expect(isR8D1824(bad)).toBe(false)
    }
  })

  it('r8d1824Ids 与表键一致', () => {
    expect(r8d1824Ids()).toEqual(Object.keys(R8D1824))
  })

  it('r8d1824Level / isR8D1824 一致', () => {
    for (const key of Object.keys(R8D1824)) expect(r8d1824Level(key)).toBe(r8d1824Of(key)!.level)
    const hit = Object.keys(R8D1824).find((k) => r8d1824Level(k) >= 4)!
    expect(isR8D1824(hit)).toBe(true)
    expect(isR8D1824('nope')).toBe(false)
  })

  it('r8d1824Line 含文字', () => {
    const key = Object.keys(R8D1824)[0]
    expect(r8d1824Line(key)).toContain(r8d1824Of(key)!.text)
  })
})
