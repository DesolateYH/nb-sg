import { describe, it, expect } from 'vitest'
import { R8D1212, r8d1212Of, r8d1212Line, r8d1212Level, isR8D1212, r8d1212Ids } from '../shared/social/npcR8d1212'

describe('NPC 镇定意', () => {
  it('每人都有镇定意记录', () => {
    for (const key of Object.keys(R8D1212)) {
      const v = r8d1212Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1212Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1212)[0]
    const v = r8d1212Of(key)!
    v.text = '污染'
    expect(r8d1212Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1212Of(bad)).toBeNull()
      expect(r8d1212Line(bad)).toBe('')
      expect(r8d1212Level(bad)).toBe(0)
      expect(isR8D1212(bad)).toBe(false)
    }
  })

  it('r8d1212Ids 与表键一致', () => {
    expect(r8d1212Ids()).toEqual(Object.keys(R8D1212))
  })

  it('r8d1212Level / isR8D1212 一致', () => {
    for (const key of Object.keys(R8D1212)) expect(r8d1212Level(key)).toBe(r8d1212Of(key)!.level)
    const hit = Object.keys(R8D1212).find((k) => r8d1212Level(k) >= 2)!
    expect(isR8D1212(hit)).toBe(true)
    expect(isR8D1212('nope')).toBe(false)
  })

  it('r8d1212Line 含文字', () => {
    const key = Object.keys(R8D1212)[0]
    expect(r8d1212Line(key)).toContain(r8d1212Of(key)!.text)
  })
})
