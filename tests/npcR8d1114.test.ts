import { describe, it, expect } from 'vitest'
import { R8D1114, r8d1114Of, r8d1114Line, r8d1114Level, isR8D1114, r8d1114Ids } from '../shared/social/npcR8d1114'

describe('NPC 决绝情', () => {
  it('每人都有决绝情记录', () => {
    for (const key of Object.keys(R8D1114)) {
      const v = r8d1114Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1114Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1114)[0]
    const v = r8d1114Of(key)!
    v.text = '污染'
    expect(r8d1114Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1114Of(bad)).toBeNull()
      expect(r8d1114Line(bad)).toBe('')
      expect(r8d1114Level(bad)).toBe(0)
      expect(isR8D1114(bad)).toBe(false)
    }
  })

  it('r8d1114Ids 与表键一致', () => {
    expect(r8d1114Ids()).toEqual(Object.keys(R8D1114))
  })

  it('r8d1114Level / isR8D1114 一致', () => {
    for (const key of Object.keys(R8D1114)) expect(r8d1114Level(key)).toBe(r8d1114Of(key)!.level)
    const hit = Object.keys(R8D1114).find((k) => r8d1114Level(k) >= 4)!
    expect(isR8D1114(hit)).toBe(true)
    expect(isR8D1114('nope')).toBe(false)
  })

  it('r8d1114Line 含文字', () => {
    const key = Object.keys(R8D1114)[0]
    expect(r8d1114Line(key)).toContain(r8d1114Of(key)!.text)
  })
})
