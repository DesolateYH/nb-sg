import { describe, it, expect } from 'vitest'
import { R8D2075, r8d2075Of, r8d2075Line, r8d2075Level, isR8D2075, r8d2075Ids } from '../shared/social/npcR8d2075'

describe('NPC 豪放风', () => {
  it('每人都有豪放风记录', () => {
    for (const key of Object.keys(R8D2075)) {
      const v = r8d2075Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2075Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2075)[0]
    const v = r8d2075Of(key)!
    v.text = '污染'
    expect(r8d2075Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2075Of(bad)).toBeNull()
      expect(r8d2075Line(bad)).toBe('')
      expect(r8d2075Level(bad)).toBe(0)
      expect(isR8D2075(bad)).toBe(false)
    }
  })

  it('r8d2075Ids 与表键一致', () => {
    expect(r8d2075Ids()).toEqual(Object.keys(R8D2075))
  })

  it('r8d2075Level / isR8D2075 一致', () => {
    for (const key of Object.keys(R8D2075)) expect(r8d2075Level(key)).toBe(r8d2075Of(key)!.level)
    const hit = Object.keys(R8D2075).find((k) => r8d2075Level(k) >= 5)!
    expect(isR8D2075(hit)).toBe(true)
    expect(isR8D2075('nope')).toBe(false)
  })

  it('r8d2075Line 含文字', () => {
    const key = Object.keys(R8D2075)[0]
    expect(r8d2075Line(key)).toContain(r8d2075Of(key)!.text)
  })
})
