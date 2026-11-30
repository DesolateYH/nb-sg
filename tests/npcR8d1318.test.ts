import { describe, it, expect } from 'vitest'
import { R8D1318, r8d1318Of, r8d1318Line, r8d1318Level, isR8D1318, r8d1318Ids } from '../shared/social/npcR8d1318'

describe('NPC 勤勉念', () => {
  it('每人都有勤勉念记录', () => {
    for (const key of Object.keys(R8D1318)) {
      const v = r8d1318Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1318Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1318)[0]
    const v = r8d1318Of(key)!
    v.text = '污染'
    expect(r8d1318Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1318Of(bad)).toBeNull()
      expect(r8d1318Line(bad)).toBe('')
      expect(r8d1318Level(bad)).toBe(0)
      expect(isR8D1318(bad)).toBe(false)
    }
  })

  it('r8d1318Ids 与表键一致', () => {
    expect(r8d1318Ids()).toEqual(Object.keys(R8D1318))
  })

  it('r8d1318Level / isR8D1318 一致', () => {
    for (const key of Object.keys(R8D1318)) expect(r8d1318Level(key)).toBe(r8d1318Of(key)!.level)
    const hit = Object.keys(R8D1318).find((k) => r8d1318Level(k) >= 3)!
    expect(isR8D1318(hit)).toBe(true)
    expect(isR8D1318('nope')).toBe(false)
  })

  it('r8d1318Line 含文字', () => {
    const key = Object.keys(R8D1318)[0]
    expect(r8d1318Line(key)).toContain(r8d1318Of(key)!.text)
  })
})
