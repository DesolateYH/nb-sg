import { describe, it, expect } from 'vitest'
import { R8D1075, r8d1075Of, r8d1075Line, r8d1075Level, isR8D1075, r8d1075Ids } from '../shared/social/npcR8d1075'

describe('NPC 豪放志', () => {
  it('每人都有豪放志记录', () => {
    for (const key of Object.keys(R8D1075)) {
      const v = r8d1075Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1075Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1075)[0]
    const v = r8d1075Of(key)!
    v.text = '污染'
    expect(r8d1075Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1075Of(bad)).toBeNull()
      expect(r8d1075Line(bad)).toBe('')
      expect(r8d1075Level(bad)).toBe(0)
      expect(isR8D1075(bad)).toBe(false)
    }
  })

  it('r8d1075Ids 与表键一致', () => {
    expect(r8d1075Ids()).toEqual(Object.keys(R8D1075))
  })

  it('r8d1075Level / isR8D1075 一致', () => {
    for (const key of Object.keys(R8D1075)) expect(r8d1075Level(key)).toBe(r8d1075Of(key)!.level)
    const hit = Object.keys(R8D1075).find((k) => r8d1075Level(k) >= 5)!
    expect(isR8D1075(hit)).toBe(true)
    expect(isR8D1075('nope')).toBe(false)
  })

  it('r8d1075Line 含文字', () => {
    const key = Object.keys(R8D1075)[0]
    expect(r8d1075Line(key)).toContain(r8d1075Of(key)!.text)
  })
})
