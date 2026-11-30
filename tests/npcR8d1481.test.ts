import { describe, it, expect } from 'vitest'
import { R8D1481, r8d1481Of, r8d1481Line, r8d1481Level, isR8D1481, r8d1481Ids } from '../shared/social/npcR8d1481'

describe('NPC 体贴思', () => {
  it('每人都有体贴思记录', () => {
    for (const key of Object.keys(R8D1481)) {
      const v = r8d1481Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1481Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1481)[0]
    const v = r8d1481Of(key)!
    v.text = '污染'
    expect(r8d1481Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1481Of(bad)).toBeNull()
      expect(r8d1481Line(bad)).toBe('')
      expect(r8d1481Level(bad)).toBe(0)
      expect(isR8D1481(bad)).toBe(false)
    }
  })

  it('r8d1481Ids 与表键一致', () => {
    expect(r8d1481Ids()).toEqual(Object.keys(R8D1481))
  })

  it('r8d1481Level / isR8D1481 一致', () => {
    for (const key of Object.keys(R8D1481)) expect(r8d1481Level(key)).toBe(r8d1481Of(key)!.level)
    const hit = Object.keys(R8D1481).find((k) => r8d1481Level(k) >= 1)!
    expect(isR8D1481(hit)).toBe(true)
    expect(isR8D1481('nope')).toBe(false)
  })

  it('r8d1481Line 含文字', () => {
    const key = Object.keys(R8D1481)[0]
    expect(r8d1481Line(key)).toContain(r8d1481Of(key)!.text)
  })
})
