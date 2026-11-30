import { describe, it, expect } from 'vitest'
import { R8D2028, r8d2028Of, r8d2028Line, r8d2028Level, isR8D2028, r8d2028Ids } from '../shared/social/npcR8d2028'

describe('NPC 老实风', () => {
  it('每人都有老实风记录', () => {
    for (const key of Object.keys(R8D2028)) {
      const v = r8d2028Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2028Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2028)[0]
    const v = r8d2028Of(key)!
    v.text = '污染'
    expect(r8d2028Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2028Of(bad)).toBeNull()
      expect(r8d2028Line(bad)).toBe('')
      expect(r8d2028Level(bad)).toBe(0)
      expect(isR8D2028(bad)).toBe(false)
    }
  })

  it('r8d2028Ids 与表键一致', () => {
    expect(r8d2028Ids()).toEqual(Object.keys(R8D2028))
  })

  it('r8d2028Level / isR8D2028 一致', () => {
    for (const key of Object.keys(R8D2028)) expect(r8d2028Level(key)).toBe(r8d2028Of(key)!.level)
    const hit = Object.keys(R8D2028).find((k) => r8d2028Level(k) >= 3)!
    expect(isR8D2028(hit)).toBe(true)
    expect(isR8D2028('nope')).toBe(false)
  })

  it('r8d2028Line 含文字', () => {
    const key = Object.keys(R8D2028)[0]
    expect(r8d2028Line(key)).toContain(r8d2028Of(key)!.text)
  })
})
