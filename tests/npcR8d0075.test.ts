import { describe, it, expect } from 'vitest'
import { R8D0075, r8d0075Of, r8d0075Line, r8d0075Level, isR8D0075, r8d0075Ids } from '../shared/social/npcR8d0075'

describe('NPC 豪放度', () => {
  it('每人都有豪放度记录', () => {
    for (const key of Object.keys(R8D0075)) {
      const v = r8d0075Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0075Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0075)[0]
    const v = r8d0075Of(key)!
    v.text = '污染'
    expect(r8d0075Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0075Of(bad)).toBeNull()
      expect(r8d0075Line(bad)).toBe('')
      expect(r8d0075Level(bad)).toBe(0)
      expect(isR8D0075(bad)).toBe(false)
    }
  })

  it('r8d0075Ids 与表键一致', () => {
    expect(r8d0075Ids()).toEqual(Object.keys(R8D0075))
  })

  it('r8d0075Level / isR8D0075 一致', () => {
    for (const key of Object.keys(R8D0075)) expect(r8d0075Level(key)).toBe(r8d0075Of(key)!.level)
    const hit = Object.keys(R8D0075).find((k) => r8d0075Level(k) >= 5)!
    expect(isR8D0075(hit)).toBe(true)
    expect(isR8D0075('nope')).toBe(false)
  })

  it('r8d0075Line 含文字', () => {
    const key = Object.keys(R8D0075)[0]
    expect(r8d0075Line(key)).toContain(r8d0075Of(key)!.text)
  })
})
