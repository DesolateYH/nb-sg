import { describe, it, expect } from 'vitest'
import { R8D2782, r8d2782Of, r8d2782Line, r8d2782Level, isR8D2782, r8d2782Ids } from '../shared/social/npcR8d2782'

describe('NPC 周到朗', () => {
  it('每人都有周到朗记录', () => {
    for (const key of Object.keys(R8D2782)) {
      const v = r8d2782Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2782Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2782)[0]
    const v = r8d2782Of(key)!
    v.text = '污染'
    expect(r8d2782Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2782Of(bad)).toBeNull()
      expect(r8d2782Line(bad)).toBe('')
      expect(r8d2782Level(bad)).toBe(0)
      expect(isR8D2782(bad)).toBe(false)
    }
  })

  it('r8d2782Ids 与表键一致', () => {
    expect(r8d2782Ids()).toEqual(Object.keys(R8D2782))
  })

  it('r8d2782Level / isR8D2782 一致', () => {
    for (const key of Object.keys(R8D2782)) expect(r8d2782Level(key)).toBe(r8d2782Of(key)!.level)
    const hit = Object.keys(R8D2782).find((k) => r8d2782Level(k) >= 2)!
    expect(isR8D2782(hit)).toBe(true)
    expect(isR8D2782('nope')).toBe(false)
  })

  it('r8d2782Line 含文字', () => {
    const key = Object.keys(R8D2782)[0]
    expect(r8d2782Line(key)).toContain(r8d2782Of(key)!.text)
  })
})
