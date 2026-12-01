import { describe, it, expect } from 'vitest'
import { R8D2584, r8d2584Of, r8d2584Line, r8d2584Level, isR8D2584, r8d2584Ids } from '../shared/social/npcR8d2584'

describe('NPC 朴素锐', () => {
  it('每人都有朴素锐记录', () => {
    for (const key of Object.keys(R8D2584)) {
      const v = r8d2584Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2584Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2584)[0]
    const v = r8d2584Of(key)!
    v.text = '污染'
    expect(r8d2584Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2584Of(bad)).toBeNull()
      expect(r8d2584Line(bad)).toBe('')
      expect(r8d2584Level(bad)).toBe(0)
      expect(isR8D2584(bad)).toBe(false)
    }
  })

  it('r8d2584Ids 与表键一致', () => {
    expect(r8d2584Ids()).toEqual(Object.keys(R8D2584))
  })

  it('r8d2584Level / isR8D2584 一致', () => {
    for (const key of Object.keys(R8D2584)) expect(r8d2584Level(key)).toBe(r8d2584Of(key)!.level)
    const hit = Object.keys(R8D2584).find((k) => r8d2584Level(k) >= 4)!
    expect(isR8D2584(hit)).toBe(true)
    expect(isR8D2584('nope')).toBe(false)
  })

  it('r8d2584Line 含文字', () => {
    const key = Object.keys(R8D2584)[0]
    expect(r8d2584Line(key)).toContain(r8d2584Of(key)!.text)
  })
})
