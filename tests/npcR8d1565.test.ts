import { describe, it, expect } from 'vitest'
import { R8D1565, r8d1565Of, r8d1565Line, r8d1565Level, isR8D1565, r8d1565Ids } from '../shared/social/npcR8d1565'

describe('NPC 自信见', () => {
  it('每人都有自信见记录', () => {
    for (const key of Object.keys(R8D1565)) {
      const v = r8d1565Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1565Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1565)[0]
    const v = r8d1565Of(key)!
    v.text = '污染'
    expect(r8d1565Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1565Of(bad)).toBeNull()
      expect(r8d1565Line(bad)).toBe('')
      expect(r8d1565Level(bad)).toBe(0)
      expect(isR8D1565(bad)).toBe(false)
    }
  })

  it('r8d1565Ids 与表键一致', () => {
    expect(r8d1565Ids()).toEqual(Object.keys(R8D1565))
  })

  it('r8d1565Level / isR8D1565 一致', () => {
    for (const key of Object.keys(R8D1565)) expect(r8d1565Level(key)).toBe(r8d1565Of(key)!.level)
    const hit = Object.keys(R8D1565).find((k) => r8d1565Level(k) >= 5)!
    expect(isR8D1565(hit)).toBe(true)
    expect(isR8D1565('nope')).toBe(false)
  })

  it('r8d1565Line 含文字', () => {
    const key = Object.keys(R8D1565)[0]
    expect(r8d1565Line(key)).toContain(r8d1565Of(key)!.text)
  })
})
