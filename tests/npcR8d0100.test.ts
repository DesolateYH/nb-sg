import { describe, it, expect } from 'vitest'
import { R8D0100, r8d0100Of, r8d0100Line, r8d0100Level, isR8D0100, r8d0100Ids } from '../shared/social/npcR8d0100'

describe('NPC 灵巧度', () => {
  it('每人都有灵巧度记录', () => {
    for (const key of Object.keys(R8D0100)) {
      const v = r8d0100Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0100Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0100)[0]
    const v = r8d0100Of(key)!
    v.text = '污染'
    expect(r8d0100Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0100Of(bad)).toBeNull()
      expect(r8d0100Line(bad)).toBe('')
      expect(r8d0100Level(bad)).toBe(0)
      expect(isR8D0100(bad)).toBe(false)
    }
  })

  it('r8d0100Ids 与表键一致', () => {
    expect(r8d0100Ids()).toEqual(Object.keys(R8D0100))
  })

  it('r8d0100Level / isR8D0100 一致', () => {
    for (const key of Object.keys(R8D0100)) expect(r8d0100Level(key)).toBe(r8d0100Of(key)!.level)
    const hit = Object.keys(R8D0100).find((k) => r8d0100Level(k) >= 5)!
    expect(isR8D0100(hit)).toBe(true)
    expect(isR8D0100('nope')).toBe(false)
  })

  it('r8d0100Line 含文字', () => {
    const key = Object.keys(R8D0100)[0]
    expect(r8d0100Line(key)).toContain(r8d0100Of(key)!.text)
  })
})
