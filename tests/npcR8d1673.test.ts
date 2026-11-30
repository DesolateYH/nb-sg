import { describe, it, expect } from 'vitest'
import { R8D1673, r8d1673Of, r8d1673Line, r8d1673Level, isR8D1673, r8d1673Ids } from '../shared/social/npcR8d1673'

describe('NPC 豪迈识', () => {
  it('每人都有豪迈识记录', () => {
    for (const key of Object.keys(R8D1673)) {
      const v = r8d1673Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1673Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1673)[0]
    const v = r8d1673Of(key)!
    v.text = '污染'
    expect(r8d1673Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1673Of(bad)).toBeNull()
      expect(r8d1673Line(bad)).toBe('')
      expect(r8d1673Level(bad)).toBe(0)
      expect(isR8D1673(bad)).toBe(false)
    }
  })

  it('r8d1673Ids 与表键一致', () => {
    expect(r8d1673Ids()).toEqual(Object.keys(R8D1673))
  })

  it('r8d1673Level / isR8D1673 一致', () => {
    for (const key of Object.keys(R8D1673)) expect(r8d1673Level(key)).toBe(r8d1673Of(key)!.level)
    const hit = Object.keys(R8D1673).find((k) => r8d1673Level(k) >= 3)!
    expect(isR8D1673(hit)).toBe(true)
    expect(isR8D1673('nope')).toBe(false)
  })

  it('r8d1673Line 含文字', () => {
    const key = Object.keys(R8D1673)[0]
    expect(r8d1673Line(key)).toContain(r8d1673Of(key)!.text)
  })
})
