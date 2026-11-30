import { describe, it, expect } from 'vitest'
import { R8D1840, r8d1840Of, r8d1840Line, r8d1840Level, isR8D1840, r8d1840Ids } from '../shared/social/npcR8d1840'

describe('NPC 亲切格', () => {
  it('每人都有亲切格记录', () => {
    for (const key of Object.keys(R8D1840)) {
      const v = r8d1840Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1840Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1840)[0]
    const v = r8d1840Of(key)!
    v.text = '污染'
    expect(r8d1840Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1840Of(bad)).toBeNull()
      expect(r8d1840Line(bad)).toBe('')
      expect(r8d1840Level(bad)).toBe(0)
      expect(isR8D1840(bad)).toBe(false)
    }
  })

  it('r8d1840Ids 与表键一致', () => {
    expect(r8d1840Ids()).toEqual(Object.keys(R8D1840))
  })

  it('r8d1840Level / isR8D1840 一致', () => {
    for (const key of Object.keys(R8D1840)) expect(r8d1840Level(key)).toBe(r8d1840Of(key)!.level)
    const hit = Object.keys(R8D1840).find((k) => r8d1840Level(k) >= 5)!
    expect(isR8D1840(hit)).toBe(true)
    expect(isR8D1840('nope')).toBe(false)
  })

  it('r8d1840Line 含文字', () => {
    const key = Object.keys(R8D1840)[0]
    expect(r8d1840Line(key)).toContain(r8d1840Of(key)!.text)
  })
})
