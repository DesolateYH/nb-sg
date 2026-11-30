import { describe, it, expect } from 'vitest'
import { R8D2057, r8d2057Of, r8d2057Line, r8d2057Level, isR8D2057, r8d2057Ids } from '../shared/social/npcR8d2057'

describe('NPC 慈悲风', () => {
  it('每人都有慈悲风记录', () => {
    for (const key of Object.keys(R8D2057)) {
      const v = r8d2057Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2057Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2057)[0]
    const v = r8d2057Of(key)!
    v.text = '污染'
    expect(r8d2057Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2057Of(bad)).toBeNull()
      expect(r8d2057Line(bad)).toBe('')
      expect(r8d2057Level(bad)).toBe(0)
      expect(isR8D2057(bad)).toBe(false)
    }
  })

  it('r8d2057Ids 与表键一致', () => {
    expect(r8d2057Ids()).toEqual(Object.keys(R8D2057))
  })

  it('r8d2057Level / isR8D2057 一致', () => {
    for (const key of Object.keys(R8D2057)) expect(r8d2057Level(key)).toBe(r8d2057Of(key)!.level)
    const hit = Object.keys(R8D2057).find((k) => r8d2057Level(k) >= 2)!
    expect(isR8D2057(hit)).toBe(true)
    expect(isR8D2057('nope')).toBe(false)
  })

  it('r8d2057Line 含文字', () => {
    const key = Object.keys(R8D2057)[0]
    expect(r8d2057Line(key)).toContain(r8d2057Of(key)!.text)
  })
})
