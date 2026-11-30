import { describe, it, expect } from 'vitest'
import { R8D1040, r8d1040Of, r8d1040Line, r8d1040Level, isR8D1040, r8d1040Ids } from '../shared/social/npcR8d1040'

describe('NPC 亲切志', () => {
  it('每人都有亲切志记录', () => {
    for (const key of Object.keys(R8D1040)) {
      const v = r8d1040Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1040Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1040)[0]
    const v = r8d1040Of(key)!
    v.text = '污染'
    expect(r8d1040Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1040Of(bad)).toBeNull()
      expect(r8d1040Line(bad)).toBe('')
      expect(r8d1040Level(bad)).toBe(0)
      expect(isR8D1040(bad)).toBe(false)
    }
  })

  it('r8d1040Ids 与表键一致', () => {
    expect(r8d1040Ids()).toEqual(Object.keys(R8D1040))
  })

  it('r8d1040Level / isR8D1040 一致', () => {
    for (const key of Object.keys(R8D1040)) expect(r8d1040Level(key)).toBe(r8d1040Of(key)!.level)
    const hit = Object.keys(R8D1040).find((k) => r8d1040Level(k) >= 5)!
    expect(isR8D1040(hit)).toBe(true)
    expect(isR8D1040('nope')).toBe(false)
  })

  it('r8d1040Line 含文字', () => {
    const key = Object.keys(R8D1040)[0]
    expect(r8d1040Line(key)).toContain(r8d1040Of(key)!.text)
  })
})
