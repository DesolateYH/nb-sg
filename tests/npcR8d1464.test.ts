import { describe, it, expect } from 'vitest'
import { R8D1464, r8d1464Of, r8d1464Line, r8d1464Level, isR8D1464, r8d1464Ids } from '../shared/social/npcR8d1464'

describe('NPC 滑稽思', () => {
  it('每人都有滑稽思记录', () => {
    for (const key of Object.keys(R8D1464)) {
      const v = r8d1464Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1464Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1464)[0]
    const v = r8d1464Of(key)!
    v.text = '污染'
    expect(r8d1464Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1464Of(bad)).toBeNull()
      expect(r8d1464Line(bad)).toBe('')
      expect(r8d1464Level(bad)).toBe(0)
      expect(isR8D1464(bad)).toBe(false)
    }
  })

  it('r8d1464Ids 与表键一致', () => {
    expect(r8d1464Ids()).toEqual(Object.keys(R8D1464))
  })

  it('r8d1464Level / isR8D1464 一致', () => {
    for (const key of Object.keys(R8D1464)) expect(r8d1464Level(key)).toBe(r8d1464Of(key)!.level)
    const hit = Object.keys(R8D1464).find((k) => r8d1464Level(k) >= 4)!
    expect(isR8D1464(hit)).toBe(true)
    expect(isR8D1464('nope')).toBe(false)
  })

  it('r8d1464Line 含文字', () => {
    const key = Object.keys(R8D1464)[0]
    expect(r8d1464Line(key)).toContain(r8d1464Of(key)!.text)
  })
})
