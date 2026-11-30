import { describe, it, expect } from 'vitest'
import { R8D1291, r8d1291Of, r8d1291Line, r8d1291Level, isR8D1291, r8d1291Ids } from '../shared/social/npcR8d1291'

describe('NPC 负责意', () => {
  it('每人都有负责意记录', () => {
    for (const key of Object.keys(R8D1291)) {
      const v = r8d1291Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1291Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1291)[0]
    const v = r8d1291Of(key)!
    v.text = '污染'
    expect(r8d1291Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1291Of(bad)).toBeNull()
      expect(r8d1291Line(bad)).toBe('')
      expect(r8d1291Level(bad)).toBe(0)
      expect(isR8D1291(bad)).toBe(false)
    }
  })

  it('r8d1291Ids 与表键一致', () => {
    expect(r8d1291Ids()).toEqual(Object.keys(R8D1291))
  })

  it('r8d1291Level / isR8D1291 一致', () => {
    for (const key of Object.keys(R8D1291)) expect(r8d1291Level(key)).toBe(r8d1291Of(key)!.level)
    const hit = Object.keys(R8D1291).find((k) => r8d1291Level(k) >= 1)!
    expect(isR8D1291(hit)).toBe(true)
    expect(isR8D1291('nope')).toBe(false)
  })

  it('r8d1291Line 含文字', () => {
    const key = Object.keys(R8D1291)[0]
    expect(r8d1291Line(key)).toContain(r8d1291Of(key)!.text)
  })
})
