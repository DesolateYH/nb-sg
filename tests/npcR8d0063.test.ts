import { describe, it, expect } from 'vitest'
import { R8D0063, r8d0063Of, r8d0063Line, r8d0063Level, isR8D0063, r8d0063Ids } from '../shared/social/npcR8d0063'

describe('NPC 风趣度', () => {
  it('每人都有风趣度记录', () => {
    for (const key of Object.keys(R8D0063)) {
      const v = r8d0063Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0063Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0063)[0]
    const v = r8d0063Of(key)!
    v.text = '污染'
    expect(r8d0063Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0063Of(bad)).toBeNull()
      expect(r8d0063Line(bad)).toBe('')
      expect(r8d0063Level(bad)).toBe(0)
      expect(isR8D0063(bad)).toBe(false)
    }
  })

  it('r8d0063Ids 与表键一致', () => {
    expect(r8d0063Ids()).toEqual(Object.keys(R8D0063))
  })

  it('r8d0063Level / isR8D0063 一致', () => {
    for (const key of Object.keys(R8D0063)) expect(r8d0063Level(key)).toBe(r8d0063Of(key)!.level)
    const hit = Object.keys(R8D0063).find((k) => r8d0063Level(k) >= 3)!
    expect(isR8D0063(hit)).toBe(true)
    expect(isR8D0063('nope')).toBe(false)
  })

  it('r8d0063Line 含文字', () => {
    const key = Object.keys(R8D0063)[0]
    expect(r8d0063Line(key)).toContain(r8d0063Of(key)!.text)
  })
})
