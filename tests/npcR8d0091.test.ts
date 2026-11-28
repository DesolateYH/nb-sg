import { describe, it, expect } from 'vitest'
import { R8D0091, r8d0091Of, r8d0091Line, r8d0091Level, isR8D0091, r8d0091Ids } from '../shared/social/npcR8d0091'

describe('NPC 负责度', () => {
  it('每人都有负责度记录', () => {
    for (const key of Object.keys(R8D0091)) {
      const v = r8d0091Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0091Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0091)[0]
    const v = r8d0091Of(key)!
    v.text = '污染'
    expect(r8d0091Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0091Of(bad)).toBeNull()
      expect(r8d0091Line(bad)).toBe('')
      expect(r8d0091Level(bad)).toBe(0)
      expect(isR8D0091(bad)).toBe(false)
    }
  })

  it('r8d0091Ids 与表键一致', () => {
    expect(r8d0091Ids()).toEqual(Object.keys(R8D0091))
  })

  it('r8d0091Level / isR8D0091 一致', () => {
    for (const key of Object.keys(R8D0091)) expect(r8d0091Level(key)).toBe(r8d0091Of(key)!.level)
    const hit = Object.keys(R8D0091).find((k) => r8d0091Level(k) >= 1)!
    expect(isR8D0091(hit)).toBe(true)
    expect(isR8D0091('nope')).toBe(false)
  })

  it('r8d0091Line 含文字', () => {
    const key = Object.keys(R8D0091)[0]
    expect(r8d0091Line(key)).toContain(r8d0091Of(key)!.text)
  })
})
