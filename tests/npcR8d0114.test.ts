import { describe, it, expect } from 'vitest'
import { R8D0114, r8d0114Of, r8d0114Line, r8d0114Level, isR8D0114, r8d0114Ids } from '../shared/social/npcR8d0114'

describe('NPC 决绝感', () => {
  it('每人都有决绝感记录', () => {
    for (const key of Object.keys(R8D0114)) {
      const v = r8d0114Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0114Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0114)[0]
    const v = r8d0114Of(key)!
    v.text = '污染'
    expect(r8d0114Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0114Of(bad)).toBeNull()
      expect(r8d0114Line(bad)).toBe('')
      expect(r8d0114Level(bad)).toBe(0)
      expect(isR8D0114(bad)).toBe(false)
    }
  })

  it('r8d0114Ids 与表键一致', () => {
    expect(r8d0114Ids()).toEqual(Object.keys(R8D0114))
  })

  it('r8d0114Level / isR8D0114 一致', () => {
    for (const key of Object.keys(R8D0114)) expect(r8d0114Level(key)).toBe(r8d0114Of(key)!.level)
    const hit = Object.keys(R8D0114).find((k) => r8d0114Level(k) >= 4)!
    expect(isR8D0114(hit)).toBe(true)
    expect(isR8D0114('nope')).toBe(false)
  })

  it('r8d0114Line 含文字', () => {
    const key = Object.keys(R8D0114)[0]
    expect(r8d0114Line(key)).toContain(r8d0114Of(key)!.text)
  })
})
