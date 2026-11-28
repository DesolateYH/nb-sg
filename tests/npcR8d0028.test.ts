import { describe, it, expect } from 'vitest'
import { R8D0028, r8d0028Of, r8d0028Line, r8d0028Level, isR8D0028, r8d0028Ids } from '../shared/social/npcR8d0028'

describe('NPC 老实度', () => {
  it('每人都有老实度记录', () => {
    for (const key of Object.keys(R8D0028)) {
      const v = r8d0028Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0028Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0028)[0]
    const v = r8d0028Of(key)!
    v.text = '污染'
    expect(r8d0028Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0028Of(bad)).toBeNull()
      expect(r8d0028Line(bad)).toBe('')
      expect(r8d0028Level(bad)).toBe(0)
      expect(isR8D0028(bad)).toBe(false)
    }
  })

  it('r8d0028Ids 与表键一致', () => {
    expect(r8d0028Ids()).toEqual(Object.keys(R8D0028))
  })

  it('r8d0028Level / isR8D0028 一致', () => {
    for (const key of Object.keys(R8D0028)) expect(r8d0028Level(key)).toBe(r8d0028Of(key)!.level)
    const hit = Object.keys(R8D0028).find((k) => r8d0028Level(k) >= 3)!
    expect(isR8D0028(hit)).toBe(true)
    expect(isR8D0028('nope')).toBe(false)
  })

  it('r8d0028Line 含文字', () => {
    const key = Object.keys(R8D0028)[0]
    expect(r8d0028Line(key)).toContain(r8d0028Of(key)!.text)
  })
})
