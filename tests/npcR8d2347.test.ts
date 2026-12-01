import { describe, it, expect } from 'vitest'
import { R8D2347, r8d2347Of, r8d2347Line, r8d2347Level, isR8D2347, r8d2347Ids } from '../shared/social/npcR8d2347'

describe('NPC 精明魂', () => {
  it('每人都有精明魂记录', () => {
    for (const key of Object.keys(R8D2347)) {
      const v = r8d2347Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2347Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2347)[0]
    const v = r8d2347Of(key)!
    v.text = '污染'
    expect(r8d2347Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2347Of(bad)).toBeNull()
      expect(r8d2347Line(bad)).toBe('')
      expect(r8d2347Level(bad)).toBe(0)
      expect(isR8D2347(bad)).toBe(false)
    }
  })

  it('r8d2347Ids 与表键一致', () => {
    expect(r8d2347Ids()).toEqual(Object.keys(R8D2347))
  })

  it('r8d2347Level / isR8D2347 一致', () => {
    for (const key of Object.keys(R8D2347)) expect(r8d2347Level(key)).toBe(r8d2347Of(key)!.level)
    const hit = Object.keys(R8D2347).find((k) => r8d2347Level(k) >= 2)!
    expect(isR8D2347(hit)).toBe(true)
    expect(isR8D2347('nope')).toBe(false)
  })

  it('r8d2347Line 含文字', () => {
    const key = Object.keys(R8D2347)[0]
    expect(r8d2347Line(key)).toContain(r8d2347Of(key)!.text)
  })
})
