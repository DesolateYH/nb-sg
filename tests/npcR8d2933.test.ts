import { describe, it, expect } from 'vitest'
import { R8D2933, r8d2933Of, r8d2933Line, r8d2933Level, isR8D2933, r8d2933Ids } from '../shared/social/npcR8d2933'

describe('NPC 开朗穆', () => {
  it('每人都有开朗穆记录', () => {
    for (const key of Object.keys(R8D2933)) {
      const v = r8d2933Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2933Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2933)[0]
    const v = r8d2933Of(key)!
    v.text = '污染'
    expect(r8d2933Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2933Of(bad)).toBeNull()
      expect(r8d2933Line(bad)).toBe('')
      expect(r8d2933Level(bad)).toBe(0)
      expect(isR8D2933(bad)).toBe(false)
    }
  })

  it('r8d2933Ids 与表键一致', () => {
    expect(r8d2933Ids()).toEqual(Object.keys(R8D2933))
  })

  it('r8d2933Level / isR8D2933 一致', () => {
    for (const key of Object.keys(R8D2933)) expect(r8d2933Level(key)).toBe(r8d2933Of(key)!.level)
    const hit = Object.keys(R8D2933).find((k) => r8d2933Level(k) >= 3)!
    expect(isR8D2933(hit)).toBe(true)
    expect(isR8D2933('nope')).toBe(false)
  })

  it('r8d2933Line 含文字', () => {
    const key = Object.keys(R8D2933)[0]
    expect(r8d2933Line(key)).toContain(r8d2933Of(key)!.text)
  })
})
