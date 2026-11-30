import { describe, it, expect } from 'vitest'
import { R8D1037, r8d1037Of, r8d1037Line, r8d1037Level, isR8D1037, r8d1037Ids } from '../shared/social/npcR8d1037'

describe('NPC 宽容志', () => {
  it('每人都有宽容志记录', () => {
    for (const key of Object.keys(R8D1037)) {
      const v = r8d1037Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1037Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1037)[0]
    const v = r8d1037Of(key)!
    v.text = '污染'
    expect(r8d1037Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1037Of(bad)).toBeNull()
      expect(r8d1037Line(bad)).toBe('')
      expect(r8d1037Level(bad)).toBe(0)
      expect(isR8D1037(bad)).toBe(false)
    }
  })

  it('r8d1037Ids 与表键一致', () => {
    expect(r8d1037Ids()).toEqual(Object.keys(R8D1037))
  })

  it('r8d1037Level / isR8D1037 一致', () => {
    for (const key of Object.keys(R8D1037)) expect(r8d1037Level(key)).toBe(r8d1037Of(key)!.level)
    const hit = Object.keys(R8D1037).find((k) => r8d1037Level(k) >= 2)!
    expect(isR8D1037(hit)).toBe(true)
    expect(isR8D1037('nope')).toBe(false)
  })

  it('r8d1037Line 含文字', () => {
    const key = Object.keys(R8D1037)[0]
    expect(r8d1037Line(key)).toContain(r8d1037Of(key)!.text)
  })
})
