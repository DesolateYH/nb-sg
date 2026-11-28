import { describe, it, expect } from 'vitest'
import { R8D0001, r8d0001Of, r8d0001Line, r8d0001Level, isR8D0001, r8d0001Ids } from '../shared/social/npcR8d0001'

describe('NPC 聪慧度', () => {
  it('每人都有聪慧度记录', () => {
    for (const key of Object.keys(R8D0001)) {
      const v = r8d0001Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0001Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0001)[0]
    const v = r8d0001Of(key)!
    v.text = '污染'
    expect(r8d0001Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0001Of(bad)).toBeNull()
      expect(r8d0001Line(bad)).toBe('')
      expect(r8d0001Level(bad)).toBe(0)
      expect(isR8D0001(bad)).toBe(false)
    }
  })

  it('r8d0001Ids 与表键一致', () => {
    expect(r8d0001Ids()).toEqual(Object.keys(R8D0001))
  })

  it('r8d0001Level / isR8D0001 一致', () => {
    for (const key of Object.keys(R8D0001)) expect(r8d0001Level(key)).toBe(r8d0001Of(key)!.level)
    const hit = Object.keys(R8D0001).find((k) => r8d0001Level(k) >= 1)!
    expect(isR8D0001(hit)).toBe(true)
    expect(isR8D0001('nope')).toBe(false)
  })

  it('r8d0001Line 含文字', () => {
    const key = Object.keys(R8D0001)[0]
    expect(r8d0001Line(key)).toContain(r8d0001Of(key)!.text)
  })
})
