import { describe, it, expect } from 'vitest'
import { R8D1028, r8d1028Of, r8d1028Line, r8d1028Level, isR8D1028, r8d1028Ids } from '../shared/social/npcR8d1028'

describe('NPC 老实志', () => {
  it('每人都有老实志记录', () => {
    for (const key of Object.keys(R8D1028)) {
      const v = r8d1028Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1028Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1028)[0]
    const v = r8d1028Of(key)!
    v.text = '污染'
    expect(r8d1028Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1028Of(bad)).toBeNull()
      expect(r8d1028Line(bad)).toBe('')
      expect(r8d1028Level(bad)).toBe(0)
      expect(isR8D1028(bad)).toBe(false)
    }
  })

  it('r8d1028Ids 与表键一致', () => {
    expect(r8d1028Ids()).toEqual(Object.keys(R8D1028))
  })

  it('r8d1028Level / isR8D1028 一致', () => {
    for (const key of Object.keys(R8D1028)) expect(r8d1028Level(key)).toBe(r8d1028Of(key)!.level)
    const hit = Object.keys(R8D1028).find((k) => r8d1028Level(k) >= 3)!
    expect(isR8D1028(hit)).toBe(true)
    expect(isR8D1028('nope')).toBe(false)
  })

  it('r8d1028Line 含文字', () => {
    const key = Object.keys(R8D1028)[0]
    expect(r8d1028Line(key)).toContain(r8d1028Of(key)!.text)
  })
})
