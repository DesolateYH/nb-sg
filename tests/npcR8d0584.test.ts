import { describe, it, expect } from 'vitest'
import { R8D0584, r8d0584Of, r8d0584Line, r8d0584Level, isR8D0584, r8d0584Ids } from '../shared/social/npcR8d0584'

describe('NPC 朴素神', () => {
  it('每人都有朴素神记录', () => {
    for (const key of Object.keys(R8D0584)) {
      const v = r8d0584Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0584Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0584)[0]
    const v = r8d0584Of(key)!
    v.text = '污染'
    expect(r8d0584Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0584Of(bad)).toBeNull()
      expect(r8d0584Line(bad)).toBe('')
      expect(r8d0584Level(bad)).toBe(0)
      expect(isR8D0584(bad)).toBe(false)
    }
  })

  it('r8d0584Ids 与表键一致', () => {
    expect(r8d0584Ids()).toEqual(Object.keys(R8D0584))
  })

  it('r8d0584Level / isR8D0584 一致', () => {
    for (const key of Object.keys(R8D0584)) expect(r8d0584Level(key)).toBe(r8d0584Of(key)!.level)
    const hit = Object.keys(R8D0584).find((k) => r8d0584Level(k) >= 4)!
    expect(isR8D0584(hit)).toBe(true)
    expect(isR8D0584('nope')).toBe(false)
  })

  it('r8d0584Line 含文字', () => {
    const key = Object.keys(R8D0584)[0]
    expect(r8d0584Line(key)).toContain(r8d0584Of(key)!.text)
  })
})
