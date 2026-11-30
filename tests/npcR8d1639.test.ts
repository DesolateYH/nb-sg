import { describe, it, expect } from 'vitest'
import { R8D1639, r8d1639Of, r8d1639Line, r8d1639Level, isR8D1639, r8d1639Ids } from '../shared/social/npcR8d1639'

describe('NPC 温和识', () => {
  it('每人都有温和识记录', () => {
    for (const key of Object.keys(R8D1639)) {
      const v = r8d1639Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1639Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1639)[0]
    const v = r8d1639Of(key)!
    v.text = '污染'
    expect(r8d1639Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1639Of(bad)).toBeNull()
      expect(r8d1639Line(bad)).toBe('')
      expect(r8d1639Level(bad)).toBe(0)
      expect(isR8D1639(bad)).toBe(false)
    }
  })

  it('r8d1639Ids 与表键一致', () => {
    expect(r8d1639Ids()).toEqual(Object.keys(R8D1639))
  })

  it('r8d1639Level / isR8D1639 一致', () => {
    for (const key of Object.keys(R8D1639)) expect(r8d1639Level(key)).toBe(r8d1639Of(key)!.level)
    const hit = Object.keys(R8D1639).find((k) => r8d1639Level(k) >= 4)!
    expect(isR8D1639(hit)).toBe(true)
    expect(isR8D1639('nope')).toBe(false)
  })

  it('r8d1639Line 含文字', () => {
    const key = Object.keys(R8D1639)[0]
    expect(r8d1639Line(key)).toContain(r8d1639Of(key)!.text)
  })
})
