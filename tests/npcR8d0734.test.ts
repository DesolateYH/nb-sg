import { describe, it, expect } from 'vitest'
import { R8D0734, r8d0734Of, r8d0734Line, r8d0734Level, isR8D0734, r8d0734Ids } from '../shared/social/npcR8d0734'

describe('NPC 乐观骨', () => {
  it('每人都有乐观骨记录', () => {
    for (const key of Object.keys(R8D0734)) {
      const v = r8d0734Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0734Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0734)[0]
    const v = r8d0734Of(key)!
    v.text = '污染'
    expect(r8d0734Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0734Of(bad)).toBeNull()
      expect(r8d0734Line(bad)).toBe('')
      expect(r8d0734Level(bad)).toBe(0)
      expect(isR8D0734(bad)).toBe(false)
    }
  })

  it('r8d0734Ids 与表键一致', () => {
    expect(r8d0734Ids()).toEqual(Object.keys(R8D0734))
  })

  it('r8d0734Level / isR8D0734 一致', () => {
    for (const key of Object.keys(R8D0734)) expect(r8d0734Level(key)).toBe(r8d0734Of(key)!.level)
    const hit = Object.keys(R8D0734).find((k) => r8d0734Level(k) >= 4)!
    expect(isR8D0734(hit)).toBe(true)
    expect(isR8D0734('nope')).toBe(false)
  })

  it('r8d0734Line 含文字', () => {
    const key = Object.keys(R8D0734)[0]
    expect(r8d0734Line(key)).toContain(r8d0734Of(key)!.text)
  })
})
