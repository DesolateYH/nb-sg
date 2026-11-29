import { describe, it, expect } from 'vitest'
import { R8D0782, r8d0782Of, r8d0782Line, r8d0782Level, isR8D0782, r8d0782Ids } from '../shared/social/npcR8d0782'

describe('NPC 周到骨', () => {
  it('每人都有周到骨记录', () => {
    for (const key of Object.keys(R8D0782)) {
      const v = r8d0782Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0782Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0782)[0]
    const v = r8d0782Of(key)!
    v.text = '污染'
    expect(r8d0782Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0782Of(bad)).toBeNull()
      expect(r8d0782Line(bad)).toBe('')
      expect(r8d0782Level(bad)).toBe(0)
      expect(isR8D0782(bad)).toBe(false)
    }
  })

  it('r8d0782Ids 与表键一致', () => {
    expect(r8d0782Ids()).toEqual(Object.keys(R8D0782))
  })

  it('r8d0782Level / isR8D0782 一致', () => {
    for (const key of Object.keys(R8D0782)) expect(r8d0782Level(key)).toBe(r8d0782Of(key)!.level)
    const hit = Object.keys(R8D0782).find((k) => r8d0782Level(k) >= 2)!
    expect(isR8D0782(hit)).toBe(true)
    expect(isR8D0782('nope')).toBe(false)
  })

  it('r8d0782Line 含文字', () => {
    const key = Object.keys(R8D0782)[0]
    expect(r8d0782Line(key)).toContain(r8d0782Of(key)!.text)
  })
})
