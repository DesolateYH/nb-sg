import { describe, it, expect } from 'vitest'
import { R8D1100, r8d1100Of, r8d1100Line, r8d1100Level, isR8D1100, r8d1100Ids } from '../shared/social/npcR8d1100'

describe('NPC 灵巧志', () => {
  it('每人都有灵巧志记录', () => {
    for (const key of Object.keys(R8D1100)) {
      const v = r8d1100Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1100Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1100)[0]
    const v = r8d1100Of(key)!
    v.text = '污染'
    expect(r8d1100Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1100Of(bad)).toBeNull()
      expect(r8d1100Line(bad)).toBe('')
      expect(r8d1100Level(bad)).toBe(0)
      expect(isR8D1100(bad)).toBe(false)
    }
  })

  it('r8d1100Ids 与表键一致', () => {
    expect(r8d1100Ids()).toEqual(Object.keys(R8D1100))
  })

  it('r8d1100Level / isR8D1100 一致', () => {
    for (const key of Object.keys(R8D1100)) expect(r8d1100Level(key)).toBe(r8d1100Of(key)!.level)
    const hit = Object.keys(R8D1100).find((k) => r8d1100Level(k) >= 5)!
    expect(isR8D1100(hit)).toBe(true)
    expect(isR8D1100('nope')).toBe(false)
  })

  it('r8d1100Line 含文字', () => {
    const key = Object.keys(R8D1100)[0]
    expect(r8d1100Line(key)).toContain(r8d1100Of(key)!.text)
  })
})
