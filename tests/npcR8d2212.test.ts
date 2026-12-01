import { describe, it, expect } from 'vitest'
import { R8D2212, r8d2212Of, r8d2212Line, r8d2212Level, isR8D2212, r8d2212Ids } from '../shared/social/npcR8d2212'

describe('NPC 镇定态', () => {
  it('每人都有镇定态记录', () => {
    for (const key of Object.keys(R8D2212)) {
      const v = r8d2212Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2212Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2212)[0]
    const v = r8d2212Of(key)!
    v.text = '污染'
    expect(r8d2212Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2212Of(bad)).toBeNull()
      expect(r8d2212Line(bad)).toBe('')
      expect(r8d2212Level(bad)).toBe(0)
      expect(isR8D2212(bad)).toBe(false)
    }
  })

  it('r8d2212Ids 与表键一致', () => {
    expect(r8d2212Ids()).toEqual(Object.keys(R8D2212))
  })

  it('r8d2212Level / isR8D2212 一致', () => {
    for (const key of Object.keys(R8D2212)) expect(r8d2212Level(key)).toBe(r8d2212Of(key)!.level)
    const hit = Object.keys(R8D2212).find((k) => r8d2212Level(k) >= 2)!
    expect(isR8D2212(hit)).toBe(true)
    expect(isR8D2212('nope')).toBe(false)
  })

  it('r8d2212Line 含文字', () => {
    const key = Object.keys(R8D2212)[0]
    expect(r8d2212Line(key)).toContain(r8d2212Of(key)!.text)
  })
})
