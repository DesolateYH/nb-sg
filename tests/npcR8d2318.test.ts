import { describe, it, expect } from 'vitest'
import { R8D2318, r8d2318Of, r8d2318Line, r8d2318Level, isR8D2318, r8d2318Ids } from '../shared/social/npcR8d2318'

describe('NPC 勤勉魂', () => {
  it('每人都有勤勉魂记录', () => {
    for (const key of Object.keys(R8D2318)) {
      const v = r8d2318Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2318Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2318)[0]
    const v = r8d2318Of(key)!
    v.text = '污染'
    expect(r8d2318Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2318Of(bad)).toBeNull()
      expect(r8d2318Line(bad)).toBe('')
      expect(r8d2318Level(bad)).toBe(0)
      expect(isR8D2318(bad)).toBe(false)
    }
  })

  it('r8d2318Ids 与表键一致', () => {
    expect(r8d2318Ids()).toEqual(Object.keys(R8D2318))
  })

  it('r8d2318Level / isR8D2318 一致', () => {
    for (const key of Object.keys(R8D2318)) expect(r8d2318Level(key)).toBe(r8d2318Of(key)!.level)
    const hit = Object.keys(R8D2318).find((k) => r8d2318Level(k) >= 3)!
    expect(isR8D2318(hit)).toBe(true)
    expect(isR8D2318('nope')).toBe(false)
  })

  it('r8d2318Line 含文字', () => {
    const key = Object.keys(R8D2318)[0]
    expect(r8d2318Line(key)).toContain(r8d2318Of(key)!.text)
  })
})
