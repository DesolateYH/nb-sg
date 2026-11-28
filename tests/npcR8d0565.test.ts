import { describe, it, expect } from 'vitest'
import { R8D0565, r8d0565Of, r8d0565Line, r8d0565Level, isR8D0565, r8d0565Ids } from '../shared/social/npcR8d0565'

describe('NPC 自信神', () => {
  it('每人都有自信神记录', () => {
    for (const key of Object.keys(R8D0565)) {
      const v = r8d0565Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0565Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0565)[0]
    const v = r8d0565Of(key)!
    v.text = '污染'
    expect(r8d0565Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0565Of(bad)).toBeNull()
      expect(r8d0565Line(bad)).toBe('')
      expect(r8d0565Level(bad)).toBe(0)
      expect(isR8D0565(bad)).toBe(false)
    }
  })

  it('r8d0565Ids 与表键一致', () => {
    expect(r8d0565Ids()).toEqual(Object.keys(R8D0565))
  })

  it('r8d0565Level / isR8D0565 一致', () => {
    for (const key of Object.keys(R8D0565)) expect(r8d0565Level(key)).toBe(r8d0565Of(key)!.level)
    const hit = Object.keys(R8D0565).find((k) => r8d0565Level(k) >= 5)!
    expect(isR8D0565(hit)).toBe(true)
    expect(isR8D0565('nope')).toBe(false)
  })

  it('r8d0565Line 含文字', () => {
    const key = Object.keys(R8D0565)[0]
    expect(r8d0565Line(key)).toContain(r8d0565Of(key)!.text)
  })
})
