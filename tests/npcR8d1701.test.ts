import { describe, it, expect } from 'vitest'
import { R8D1701, r8d1701Of, r8d1701Line, r8d1701Level, isR8D1701, r8d1701Ids } from '../shared/social/npcR8d1701'

describe('NPC 聪慧品', () => {
  it('每人都有聪慧品记录', () => {
    for (const key of Object.keys(R8D1701)) {
      const v = r8d1701Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1701Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1701)[0]
    const v = r8d1701Of(key)!
    v.text = '污染'
    expect(r8d1701Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1701Of(bad)).toBeNull()
      expect(r8d1701Line(bad)).toBe('')
      expect(r8d1701Level(bad)).toBe(0)
      expect(isR8D1701(bad)).toBe(false)
    }
  })

  it('r8d1701Ids 与表键一致', () => {
    expect(r8d1701Ids()).toEqual(Object.keys(R8D1701))
  })

  it('r8d1701Level / isR8D1701 一致', () => {
    for (const key of Object.keys(R8D1701)) expect(r8d1701Level(key)).toBe(r8d1701Of(key)!.level)
    const hit = Object.keys(R8D1701).find((k) => r8d1701Level(k) >= 1)!
    expect(isR8D1701(hit)).toBe(true)
    expect(isR8D1701('nope')).toBe(false)
  })

  it('r8d1701Line 含文字', () => {
    const key = Object.keys(R8D1701)[0]
    expect(r8d1701Line(key)).toContain(r8d1701Of(key)!.text)
  })
})
