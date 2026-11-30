import { describe, it, expect } from 'vitest'
import { R8D1091, r8d1091Of, r8d1091Line, r8d1091Level, isR8D1091, r8d1091Ids } from '../shared/social/npcR8d1091'

describe('NPC 负责志', () => {
  it('每人都有负责志记录', () => {
    for (const key of Object.keys(R8D1091)) {
      const v = r8d1091Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1091Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1091)[0]
    const v = r8d1091Of(key)!
    v.text = '污染'
    expect(r8d1091Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1091Of(bad)).toBeNull()
      expect(r8d1091Line(bad)).toBe('')
      expect(r8d1091Level(bad)).toBe(0)
      expect(isR8D1091(bad)).toBe(false)
    }
  })

  it('r8d1091Ids 与表键一致', () => {
    expect(r8d1091Ids()).toEqual(Object.keys(R8D1091))
  })

  it('r8d1091Level / isR8D1091 一致', () => {
    for (const key of Object.keys(R8D1091)) expect(r8d1091Level(key)).toBe(r8d1091Of(key)!.level)
    const hit = Object.keys(R8D1091).find((k) => r8d1091Level(k) >= 1)!
    expect(isR8D1091(hit)).toBe(true)
    expect(isR8D1091('nope')).toBe(false)
  })

  it('r8d1091Line 含文字', () => {
    const key = Object.keys(R8D1091)[0]
    expect(r8d1091Line(key)).toContain(r8d1091Of(key)!.text)
  })
})
