import { describe, it, expect } from 'vitest'
import { R8D1750, r8d1750Of, r8d1750Line, r8d1750Level, isR8D1750, r8d1750Ids } from '../shared/social/npcR8d1750'

describe('NPC 世故品', () => {
  it('每人都有世故品记录', () => {
    for (const key of Object.keys(R8D1750)) {
      const v = r8d1750Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1750Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1750)[0]
    const v = r8d1750Of(key)!
    v.text = '污染'
    expect(r8d1750Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1750Of(bad)).toBeNull()
      expect(r8d1750Line(bad)).toBe('')
      expect(r8d1750Level(bad)).toBe(0)
      expect(isR8D1750(bad)).toBe(false)
    }
  })

  it('r8d1750Ids 与表键一致', () => {
    expect(r8d1750Ids()).toEqual(Object.keys(R8D1750))
  })

  it('r8d1750Level / isR8D1750 一致', () => {
    for (const key of Object.keys(R8D1750)) expect(r8d1750Level(key)).toBe(r8d1750Of(key)!.level)
    const hit = Object.keys(R8D1750).find((k) => r8d1750Level(k) >= 5)!
    expect(isR8D1750(hit)).toBe(true)
    expect(isR8D1750('nope')).toBe(false)
  })

  it('r8d1750Line 含文字', () => {
    const key = Object.keys(R8D1750)[0]
    expect(r8d1750Line(key)).toContain(r8d1750Of(key)!.text)
  })
})
