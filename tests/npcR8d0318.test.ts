import { describe, it, expect } from 'vitest'
import { R8D0318, r8d0318Of, r8d0318Line, r8d0318Level, isR8D0318, r8d0318Ids } from '../shared/social/npcR8d0318'

describe('NPC 勤勉心', () => {
  it('每人都有勤勉心记录', () => {
    for (const key of Object.keys(R8D0318)) {
      const v = r8d0318Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0318Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0318)[0]
    const v = r8d0318Of(key)!
    v.text = '污染'
    expect(r8d0318Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0318Of(bad)).toBeNull()
      expect(r8d0318Line(bad)).toBe('')
      expect(r8d0318Level(bad)).toBe(0)
      expect(isR8D0318(bad)).toBe(false)
    }
  })

  it('r8d0318Ids 与表键一致', () => {
    expect(r8d0318Ids()).toEqual(Object.keys(R8D0318))
  })

  it('r8d0318Level / isR8D0318 一致', () => {
    for (const key of Object.keys(R8D0318)) expect(r8d0318Level(key)).toBe(r8d0318Of(key)!.level)
    const hit = Object.keys(R8D0318).find((k) => r8d0318Level(k) >= 3)!
    expect(isR8D0318(hit)).toBe(true)
    expect(isR8D0318('nope')).toBe(false)
  })

  it('r8d0318Line 含文字', () => {
    const key = Object.keys(R8D0318)[0]
    expect(r8d0318Line(key)).toContain(r8d0318Of(key)!.text)
  })
})
