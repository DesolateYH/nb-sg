import { describe, it, expect } from 'vitest'
import { R8D0701, r8d0701Of, r8d0701Line, r8d0701Level, isR8D0701, r8d0701Ids } from '../shared/social/npcR8d0701'

describe('NPC 聪慧骨', () => {
  it('每人都有聪慧骨记录', () => {
    for (const key of Object.keys(R8D0701)) {
      const v = r8d0701Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0701Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0701)[0]
    const v = r8d0701Of(key)!
    v.text = '污染'
    expect(r8d0701Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0701Of(bad)).toBeNull()
      expect(r8d0701Line(bad)).toBe('')
      expect(r8d0701Level(bad)).toBe(0)
      expect(isR8D0701(bad)).toBe(false)
    }
  })

  it('r8d0701Ids 与表键一致', () => {
    expect(r8d0701Ids()).toEqual(Object.keys(R8D0701))
  })

  it('r8d0701Level / isR8D0701 一致', () => {
    for (const key of Object.keys(R8D0701)) expect(r8d0701Level(key)).toBe(r8d0701Of(key)!.level)
    const hit = Object.keys(R8D0701).find((k) => r8d0701Level(k) >= 1)!
    expect(isR8D0701(hit)).toBe(true)
    expect(isR8D0701('nope')).toBe(false)
  })

  it('r8d0701Line 含文字', () => {
    const key = Object.keys(R8D0701)[0]
    expect(r8d0701Line(key)).toContain(r8d0701Of(key)!.text)
  })
})
