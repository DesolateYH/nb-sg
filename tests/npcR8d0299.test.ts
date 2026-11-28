import { describe, it, expect } from 'vitest'
import { R8D0299, r8d0299Of, r8d0299Line, r8d0299Level, isR8D0299, r8d0299Ids } from '../shared/social/npcR8d0299'

describe('NPC 机智性', () => {
  it('每人都有机智性记录', () => {
    for (const key of Object.keys(R8D0299)) {
      const v = r8d0299Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0299Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0299)[0]
    const v = r8d0299Of(key)!
    v.text = '污染'
    expect(r8d0299Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0299Of(bad)).toBeNull()
      expect(r8d0299Line(bad)).toBe('')
      expect(r8d0299Level(bad)).toBe(0)
      expect(isR8D0299(bad)).toBe(false)
    }
  })

  it('r8d0299Ids 与表键一致', () => {
    expect(r8d0299Ids()).toEqual(Object.keys(R8D0299))
  })

  it('r8d0299Level / isR8D0299 一致', () => {
    for (const key of Object.keys(R8D0299)) expect(r8d0299Level(key)).toBe(r8d0299Of(key)!.level)
    const hit = Object.keys(R8D0299).find((k) => r8d0299Level(k) >= 4)!
    expect(isR8D0299(hit)).toBe(true)
    expect(isR8D0299('nope')).toBe(false)
  })

  it('r8d0299Line 含文字', () => {
    const key = Object.keys(R8D0299)[0]
    expect(r8d0299Line(key)).toContain(r8d0299Of(key)!.text)
  })
})
