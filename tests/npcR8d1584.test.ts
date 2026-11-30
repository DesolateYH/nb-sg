import { describe, it, expect } from 'vitest'
import { R8D1584, r8d1584Of, r8d1584Line, r8d1584Level, isR8D1584, r8d1584Ids } from '../shared/social/npcR8d1584'

describe('NPC 朴素见', () => {
  it('每人都有朴素见记录', () => {
    for (const key of Object.keys(R8D1584)) {
      const v = r8d1584Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1584Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1584)[0]
    const v = r8d1584Of(key)!
    v.text = '污染'
    expect(r8d1584Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1584Of(bad)).toBeNull()
      expect(r8d1584Line(bad)).toBe('')
      expect(r8d1584Level(bad)).toBe(0)
      expect(isR8D1584(bad)).toBe(false)
    }
  })

  it('r8d1584Ids 与表键一致', () => {
    expect(r8d1584Ids()).toEqual(Object.keys(R8D1584))
  })

  it('r8d1584Level / isR8D1584 一致', () => {
    for (const key of Object.keys(R8D1584)) expect(r8d1584Level(key)).toBe(r8d1584Of(key)!.level)
    const hit = Object.keys(R8D1584).find((k) => r8d1584Level(k) >= 4)!
    expect(isR8D1584(hit)).toBe(true)
    expect(isR8D1584('nope')).toBe(false)
  })

  it('r8d1584Line 含文字', () => {
    const key = Object.keys(R8D1584)[0]
    expect(r8d1584Line(key)).toContain(r8d1584Of(key)!.text)
  })
})
