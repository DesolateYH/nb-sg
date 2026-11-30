import { describe, it, expect } from 'vitest'
import { R8D1782, r8d1782Of, r8d1782Line, r8d1782Level, isR8D1782, r8d1782Ids } from '../shared/social/npcR8d1782'

describe('NPC 周到品', () => {
  it('每人都有周到品记录', () => {
    for (const key of Object.keys(R8D1782)) {
      const v = r8d1782Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1782Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1782)[0]
    const v = r8d1782Of(key)!
    v.text = '污染'
    expect(r8d1782Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1782Of(bad)).toBeNull()
      expect(r8d1782Line(bad)).toBe('')
      expect(r8d1782Level(bad)).toBe(0)
      expect(isR8D1782(bad)).toBe(false)
    }
  })

  it('r8d1782Ids 与表键一致', () => {
    expect(r8d1782Ids()).toEqual(Object.keys(R8D1782))
  })

  it('r8d1782Level / isR8D1782 一致', () => {
    for (const key of Object.keys(R8D1782)) expect(r8d1782Level(key)).toBe(r8d1782Of(key)!.level)
    const hit = Object.keys(R8D1782).find((k) => r8d1782Level(k) >= 2)!
    expect(isR8D1782(hit)).toBe(true)
    expect(isR8D1782('nope')).toBe(false)
  })

  it('r8d1782Line 含文字', () => {
    const key = Object.keys(R8D1782)[0]
    expect(r8d1782Line(key)).toContain(r8d1782Of(key)!.text)
  })
})
