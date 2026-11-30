import { describe, it, expect } from 'vitest'
import { R8D2091, r8d2091Of, r8d2091Line, r8d2091Level, isR8D2091, r8d2091Ids } from '../shared/social/npcR8d2091'

describe('NPC 负责风', () => {
  it('每人都有负责风记录', () => {
    for (const key of Object.keys(R8D2091)) {
      const v = r8d2091Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2091Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2091)[0]
    const v = r8d2091Of(key)!
    v.text = '污染'
    expect(r8d2091Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2091Of(bad)).toBeNull()
      expect(r8d2091Line(bad)).toBe('')
      expect(r8d2091Level(bad)).toBe(0)
      expect(isR8D2091(bad)).toBe(false)
    }
  })

  it('r8d2091Ids 与表键一致', () => {
    expect(r8d2091Ids()).toEqual(Object.keys(R8D2091))
  })

  it('r8d2091Level / isR8D2091 一致', () => {
    for (const key of Object.keys(R8D2091)) expect(r8d2091Level(key)).toBe(r8d2091Of(key)!.level)
    const hit = Object.keys(R8D2091).find((k) => r8d2091Level(k) >= 1)!
    expect(isR8D2091(hit)).toBe(true)
    expect(isR8D2091('nope')).toBe(false)
  })

  it('r8d2091Line 含文字', () => {
    const key = Object.keys(R8D2091)[0]
    expect(r8d2091Line(key)).toContain(r8d2091Of(key)!.text)
  })
})
