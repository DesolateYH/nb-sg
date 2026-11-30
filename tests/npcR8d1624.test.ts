import { describe, it, expect } from 'vitest'
import { R8D1624, r8d1624Of, r8d1624Line, r8d1624Level, isR8D1624, r8d1624Ids } from '../shared/social/npcR8d1624'

describe('NPC 细心识', () => {
  it('每人都有细心识记录', () => {
    for (const key of Object.keys(R8D1624)) {
      const v = r8d1624Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1624Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1624)[0]
    const v = r8d1624Of(key)!
    v.text = '污染'
    expect(r8d1624Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1624Of(bad)).toBeNull()
      expect(r8d1624Line(bad)).toBe('')
      expect(r8d1624Level(bad)).toBe(0)
      expect(isR8D1624(bad)).toBe(false)
    }
  })

  it('r8d1624Ids 与表键一致', () => {
    expect(r8d1624Ids()).toEqual(Object.keys(R8D1624))
  })

  it('r8d1624Level / isR8D1624 一致', () => {
    for (const key of Object.keys(R8D1624)) expect(r8d1624Level(key)).toBe(r8d1624Of(key)!.level)
    const hit = Object.keys(R8D1624).find((k) => r8d1624Level(k) >= 4)!
    expect(isR8D1624(hit)).toBe(true)
    expect(isR8D1624('nope')).toBe(false)
  })

  it('r8d1624Line 含文字', () => {
    const key = Object.keys(R8D1624)[0]
    expect(r8d1624Line(key)).toContain(r8d1624Of(key)!.text)
  })
})
