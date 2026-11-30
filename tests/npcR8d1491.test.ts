import { describe, it, expect } from 'vitest'
import { R8D1491, r8d1491Of, r8d1491Line, r8d1491Level, isR8D1491, r8d1491Ids } from '../shared/social/npcR8d1491'

describe('NPC 负责思', () => {
  it('每人都有负责思记录', () => {
    for (const key of Object.keys(R8D1491)) {
      const v = r8d1491Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1491Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1491)[0]
    const v = r8d1491Of(key)!
    v.text = '污染'
    expect(r8d1491Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1491Of(bad)).toBeNull()
      expect(r8d1491Line(bad)).toBe('')
      expect(r8d1491Level(bad)).toBe(0)
      expect(isR8D1491(bad)).toBe(false)
    }
  })

  it('r8d1491Ids 与表键一致', () => {
    expect(r8d1491Ids()).toEqual(Object.keys(R8D1491))
  })

  it('r8d1491Level / isR8D1491 一致', () => {
    for (const key of Object.keys(R8D1491)) expect(r8d1491Level(key)).toBe(r8d1491Of(key)!.level)
    const hit = Object.keys(R8D1491).find((k) => r8d1491Level(k) >= 1)!
    expect(isR8D1491(hit)).toBe(true)
    expect(isR8D1491('nope')).toBe(false)
  })

  it('r8d1491Line 含文字', () => {
    const key = Object.keys(R8D1491)[0]
    expect(r8d1491Line(key)).toContain(r8d1491Of(key)!.text)
  })
})
