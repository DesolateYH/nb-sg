import { describe, it, expect } from 'vitest'
import { R8D1325, r8d1325Of, r8d1325Line, r8d1325Level, isR8D1325, r8d1325Ids } from '../shared/social/npcR8d1325'

describe('NPC 耐心念', () => {
  it('每人都有耐心念记录', () => {
    for (const key of Object.keys(R8D1325)) {
      const v = r8d1325Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1325Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1325)[0]
    const v = r8d1325Of(key)!
    v.text = '污染'
    expect(r8d1325Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1325Of(bad)).toBeNull()
      expect(r8d1325Line(bad)).toBe('')
      expect(r8d1325Level(bad)).toBe(0)
      expect(isR8D1325(bad)).toBe(false)
    }
  })

  it('r8d1325Ids 与表键一致', () => {
    expect(r8d1325Ids()).toEqual(Object.keys(R8D1325))
  })

  it('r8d1325Level / isR8D1325 一致', () => {
    for (const key of Object.keys(R8D1325)) expect(r8d1325Level(key)).toBe(r8d1325Of(key)!.level)
    const hit = Object.keys(R8D1325).find((k) => r8d1325Level(k) >= 5)!
    expect(isR8D1325(hit)).toBe(true)
    expect(isR8D1325('nope')).toBe(false)
  })

  it('r8d1325Line 含文字', () => {
    const key = Object.keys(R8D1325)[0]
    expect(r8d1325Line(key)).toContain(r8d1325Of(key)!.text)
  })
})
