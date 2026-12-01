import { describe, it, expect } from 'vitest'
import { R8D2464, r8d2464Of, r8d2464Line, r8d2464Level, isR8D2464, r8d2464Ids } from '../shared/social/npcR8d2464'

describe('NPC 滑稽魄', () => {
  it('每人都有滑稽魄记录', () => {
    for (const key of Object.keys(R8D2464)) {
      const v = r8d2464Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2464Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2464)[0]
    const v = r8d2464Of(key)!
    v.text = '污染'
    expect(r8d2464Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2464Of(bad)).toBeNull()
      expect(r8d2464Line(bad)).toBe('')
      expect(r8d2464Level(bad)).toBe(0)
      expect(isR8D2464(bad)).toBe(false)
    }
  })

  it('r8d2464Ids 与表键一致', () => {
    expect(r8d2464Ids()).toEqual(Object.keys(R8D2464))
  })

  it('r8d2464Level / isR8D2464 一致', () => {
    for (const key of Object.keys(R8D2464)) expect(r8d2464Level(key)).toBe(r8d2464Of(key)!.level)
    const hit = Object.keys(R8D2464).find((k) => r8d2464Level(k) >= 4)!
    expect(isR8D2464(hit)).toBe(true)
    expect(isR8D2464('nope')).toBe(false)
  })

  it('r8d2464Line 含文字', () => {
    const key = Object.keys(R8D2464)[0]
    expect(r8d2464Line(key)).toContain(r8d2464Of(key)!.text)
  })
})
