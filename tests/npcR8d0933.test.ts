import { describe, it, expect } from 'vitest'
import { R8D0933, r8d0933Of, r8d0933Line, r8d0933Level, isR8D0933, r8d0933Ids } from '../shared/social/npcR8d0933'

describe('NPC 开朗锋', () => {
  it('每人都有开朗锋记录', () => {
    for (const key of Object.keys(R8D0933)) {
      const v = r8d0933Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0933Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0933)[0]
    const v = r8d0933Of(key)!
    v.text = '污染'
    expect(r8d0933Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0933Of(bad)).toBeNull()
      expect(r8d0933Line(bad)).toBe('')
      expect(r8d0933Level(bad)).toBe(0)
      expect(isR8D0933(bad)).toBe(false)
    }
  })

  it('r8d0933Ids 与表键一致', () => {
    expect(r8d0933Ids()).toEqual(Object.keys(R8D0933))
  })

  it('r8d0933Level / isR8D0933 一致', () => {
    for (const key of Object.keys(R8D0933)) expect(r8d0933Level(key)).toBe(r8d0933Of(key)!.level)
    const hit = Object.keys(R8D0933).find((k) => r8d0933Level(k) >= 3)!
    expect(isR8D0933(hit)).toBe(true)
    expect(isR8D0933('nope')).toBe(false)
  })

  it('r8d0933Line 含文字', () => {
    const key = Object.keys(R8D0933)[0]
    expect(r8d0933Line(key)).toContain(r8d0933Of(key)!.text)
  })
})
