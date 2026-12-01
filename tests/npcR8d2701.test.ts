import { describe, it, expect } from 'vitest'
import { R8D2701, r8d2701Of, r8d2701Line, r8d2701Level, isR8D2701, r8d2701Ids } from '../shared/social/npcR8d2701'

describe('NPC 聪慧朗', () => {
  it('每人都有聪慧朗记录', () => {
    for (const key of Object.keys(R8D2701)) {
      const v = r8d2701Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2701Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2701)[0]
    const v = r8d2701Of(key)!
    v.text = '污染'
    expect(r8d2701Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2701Of(bad)).toBeNull()
      expect(r8d2701Line(bad)).toBe('')
      expect(r8d2701Level(bad)).toBe(0)
      expect(isR8D2701(bad)).toBe(false)
    }
  })

  it('r8d2701Ids 与表键一致', () => {
    expect(r8d2701Ids()).toEqual(Object.keys(R8D2701))
  })

  it('r8d2701Level / isR8D2701 一致', () => {
    for (const key of Object.keys(R8D2701)) expect(r8d2701Level(key)).toBe(r8d2701Of(key)!.level)
    const hit = Object.keys(R8D2701).find((k) => r8d2701Level(k) >= 1)!
    expect(isR8D2701(hit)).toBe(true)
    expect(isR8D2701('nope')).toBe(false)
  })

  it('r8d2701Line 含文字', () => {
    const key = Object.keys(R8D2701)[0]
    expect(r8d2701Line(key)).toContain(r8d2701Of(key)!.text)
  })
})
