import { describe, it, expect } from 'vitest'
import { R8D2639, r8d2639Of, r8d2639Line, r8d2639Level, isR8D2639, r8d2639Ids } from '../shared/social/npcR8d2639'

describe('NPC 温和韧', () => {
  it('每人都有温和韧记录', () => {
    for (const key of Object.keys(R8D2639)) {
      const v = r8d2639Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2639Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2639)[0]
    const v = r8d2639Of(key)!
    v.text = '污染'
    expect(r8d2639Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2639Of(bad)).toBeNull()
      expect(r8d2639Line(bad)).toBe('')
      expect(r8d2639Level(bad)).toBe(0)
      expect(isR8D2639(bad)).toBe(false)
    }
  })

  it('r8d2639Ids 与表键一致', () => {
    expect(r8d2639Ids()).toEqual(Object.keys(R8D2639))
  })

  it('r8d2639Level / isR8D2639 一致', () => {
    for (const key of Object.keys(R8D2639)) expect(r8d2639Level(key)).toBe(r8d2639Of(key)!.level)
    const hit = Object.keys(R8D2639).find((k) => r8d2639Level(k) >= 4)!
    expect(isR8D2639(hit)).toBe(true)
    expect(isR8D2639('nope')).toBe(false)
  })

  it('r8d2639Line 含文字', () => {
    const key = Object.keys(R8D2639)[0]
    expect(r8d2639Line(key)).toContain(r8d2639Of(key)!.text)
  })
})
