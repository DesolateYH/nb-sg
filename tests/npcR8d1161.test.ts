import { describe, it, expect } from 'vitest'
import { R8D1161, r8d1161Of, r8d1161Line, r8d1161Level, isR8D1161, r8d1161Ids } from '../shared/social/npcR8d1161'

describe('NPC 幽默情', () => {
  it('每人都有幽默情记录', () => {
    for (const key of Object.keys(R8D1161)) {
      const v = r8d1161Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1161Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1161)[0]
    const v = r8d1161Of(key)!
    v.text = '污染'
    expect(r8d1161Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1161Of(bad)).toBeNull()
      expect(r8d1161Line(bad)).toBe('')
      expect(r8d1161Level(bad)).toBe(0)
      expect(isR8D1161(bad)).toBe(false)
    }
  })

  it('r8d1161Ids 与表键一致', () => {
    expect(r8d1161Ids()).toEqual(Object.keys(R8D1161))
  })

  it('r8d1161Level / isR8D1161 一致', () => {
    for (const key of Object.keys(R8D1161)) expect(r8d1161Level(key)).toBe(r8d1161Of(key)!.level)
    const hit = Object.keys(R8D1161).find((k) => r8d1161Level(k) >= 1)!
    expect(isR8D1161(hit)).toBe(true)
    expect(isR8D1161('nope')).toBe(false)
  })

  it('r8d1161Line 含文字', () => {
    const key = Object.keys(R8D1161)[0]
    expect(r8d1161Line(key)).toContain(r8d1161Of(key)!.text)
  })
})
