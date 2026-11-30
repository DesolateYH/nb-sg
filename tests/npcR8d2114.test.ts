import { describe, it, expect } from 'vitest'
import { R8D2114, r8d2114Of, r8d2114Line, r8d2114Level, isR8D2114, r8d2114Ids } from '../shared/social/npcR8d2114'

describe('NPC 决绝姿', () => {
  it('每人都有决绝姿记录', () => {
    for (const key of Object.keys(R8D2114)) {
      const v = r8d2114Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2114Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2114)[0]
    const v = r8d2114Of(key)!
    v.text = '污染'
    expect(r8d2114Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2114Of(bad)).toBeNull()
      expect(r8d2114Line(bad)).toBe('')
      expect(r8d2114Level(bad)).toBe(0)
      expect(isR8D2114(bad)).toBe(false)
    }
  })

  it('r8d2114Ids 与表键一致', () => {
    expect(r8d2114Ids()).toEqual(Object.keys(R8D2114))
  })

  it('r8d2114Level / isR8D2114 一致', () => {
    for (const key of Object.keys(R8D2114)) expect(r8d2114Level(key)).toBe(r8d2114Of(key)!.level)
    const hit = Object.keys(R8D2114).find((k) => r8d2114Level(k) >= 4)!
    expect(isR8D2114(hit)).toBe(true)
    expect(isR8D2114('nope')).toBe(false)
  })

  it('r8d2114Line 含文字', () => {
    const key = Object.keys(R8D2114)[0]
    expect(r8d2114Line(key)).toContain(r8d2114Of(key)!.text)
  })
})
