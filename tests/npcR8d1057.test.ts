import { describe, it, expect } from 'vitest'
import { R8D1057, r8d1057Of, r8d1057Line, r8d1057Level, isR8D1057, r8d1057Ids } from '../shared/social/npcR8d1057'

describe('NPC 慈悲志', () => {
  it('每人都有慈悲志记录', () => {
    for (const key of Object.keys(R8D1057)) {
      const v = r8d1057Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1057Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1057)[0]
    const v = r8d1057Of(key)!
    v.text = '污染'
    expect(r8d1057Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1057Of(bad)).toBeNull()
      expect(r8d1057Line(bad)).toBe('')
      expect(r8d1057Level(bad)).toBe(0)
      expect(isR8D1057(bad)).toBe(false)
    }
  })

  it('r8d1057Ids 与表键一致', () => {
    expect(r8d1057Ids()).toEqual(Object.keys(R8D1057))
  })

  it('r8d1057Level / isR8D1057 一致', () => {
    for (const key of Object.keys(R8D1057)) expect(r8d1057Level(key)).toBe(r8d1057Of(key)!.level)
    const hit = Object.keys(R8D1057).find((k) => r8d1057Level(k) >= 2)!
    expect(isR8D1057(hit)).toBe(true)
    expect(isR8D1057('nope')).toBe(false)
  })

  it('r8d1057Line 含文字', () => {
    const key = Object.keys(R8D1057)[0]
    expect(r8d1057Line(key)).toContain(r8d1057Of(key)!.text)
  })
})
