import { describe, it, expect } from 'vitest'
import { R8D2037, r8d2037Of, r8d2037Line, r8d2037Level, isR8D2037, r8d2037Ids } from '../shared/social/npcR8d2037'

describe('NPC 宽容风', () => {
  it('每人都有宽容风记录', () => {
    for (const key of Object.keys(R8D2037)) {
      const v = r8d2037Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2037Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2037)[0]
    const v = r8d2037Of(key)!
    v.text = '污染'
    expect(r8d2037Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2037Of(bad)).toBeNull()
      expect(r8d2037Line(bad)).toBe('')
      expect(r8d2037Level(bad)).toBe(0)
      expect(isR8D2037(bad)).toBe(false)
    }
  })

  it('r8d2037Ids 与表键一致', () => {
    expect(r8d2037Ids()).toEqual(Object.keys(R8D2037))
  })

  it('r8d2037Level / isR8D2037 一致', () => {
    for (const key of Object.keys(R8D2037)) expect(r8d2037Level(key)).toBe(r8d2037Of(key)!.level)
    const hit = Object.keys(R8D2037).find((k) => r8d2037Level(k) >= 2)!
    expect(isR8D2037(hit)).toBe(true)
    expect(isR8D2037('nope')).toBe(false)
  })

  it('r8d2037Line 含文字', () => {
    const key = Object.keys(R8D2037)[0]
    expect(r8d2037Line(key)).toContain(r8d2037Of(key)!.text)
  })
})
