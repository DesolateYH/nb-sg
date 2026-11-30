import { describe, it, expect } from 'vitest'
import { R8D2001, r8d2001Of, r8d2001Line, r8d2001Level, isR8D2001, r8d2001Ids } from '../shared/social/npcR8d2001'

describe('NPC 聪慧风', () => {
  it('每人都有聪慧风记录', () => {
    for (const key of Object.keys(R8D2001)) {
      const v = r8d2001Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2001Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2001)[0]
    const v = r8d2001Of(key)!
    v.text = '污染'
    expect(r8d2001Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2001Of(bad)).toBeNull()
      expect(r8d2001Line(bad)).toBe('')
      expect(r8d2001Level(bad)).toBe(0)
      expect(isR8D2001(bad)).toBe(false)
    }
  })

  it('r8d2001Ids 与表键一致', () => {
    expect(r8d2001Ids()).toEqual(Object.keys(R8D2001))
  })

  it('r8d2001Level / isR8D2001 一致', () => {
    for (const key of Object.keys(R8D2001)) expect(r8d2001Level(key)).toBe(r8d2001Of(key)!.level)
    const hit = Object.keys(R8D2001).find((k) => r8d2001Level(k) >= 1)!
    expect(isR8D2001(hit)).toBe(true)
    expect(isR8D2001('nope')).toBe(false)
  })

  it('r8d2001Line 含文字', () => {
    const key = Object.keys(R8D2001)[0]
    expect(r8d2001Line(key)).toContain(r8d2001Of(key)!.text)
  })
})
