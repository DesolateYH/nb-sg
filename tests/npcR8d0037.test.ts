import { describe, it, expect } from 'vitest'
import { R8D0037, r8d0037Of, r8d0037Line, r8d0037Level, isR8D0037, r8d0037Ids } from '../shared/social/npcR8d0037'

describe('NPC 宽容度', () => {
  it('每人都有宽容度记录', () => {
    for (const key of Object.keys(R8D0037)) {
      const v = r8d0037Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0037Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0037)[0]
    const v = r8d0037Of(key)!
    v.text = '污染'
    expect(r8d0037Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0037Of(bad)).toBeNull()
      expect(r8d0037Line(bad)).toBe('')
      expect(r8d0037Level(bad)).toBe(0)
      expect(isR8D0037(bad)).toBe(false)
    }
  })

  it('r8d0037Ids 与表键一致', () => {
    expect(r8d0037Ids()).toEqual(Object.keys(R8D0037))
  })

  it('r8d0037Level / isR8D0037 一致', () => {
    for (const key of Object.keys(R8D0037)) expect(r8d0037Level(key)).toBe(r8d0037Of(key)!.level)
    const hit = Object.keys(R8D0037).find((k) => r8d0037Level(k) >= 2)!
    expect(isR8D0037(hit)).toBe(true)
    expect(isR8D0037('nope')).toBe(false)
  })

  it('r8d0037Line 含文字', () => {
    const key = Object.keys(R8D0037)[0]
    expect(r8d0037Line(key)).toContain(r8d0037Of(key)!.text)
  })
})
