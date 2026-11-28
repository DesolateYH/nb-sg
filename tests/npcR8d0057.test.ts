import { describe, it, expect } from 'vitest'
import { R8D0057, r8d0057Of, r8d0057Line, r8d0057Level, isR8D0057, r8d0057Ids } from '../shared/social/npcR8d0057'

describe('NPC 慈悲度', () => {
  it('每人都有慈悲度记录', () => {
    for (const key of Object.keys(R8D0057)) {
      const v = r8d0057Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0057Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0057)[0]
    const v = r8d0057Of(key)!
    v.text = '污染'
    expect(r8d0057Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0057Of(bad)).toBeNull()
      expect(r8d0057Line(bad)).toBe('')
      expect(r8d0057Level(bad)).toBe(0)
      expect(isR8D0057(bad)).toBe(false)
    }
  })

  it('r8d0057Ids 与表键一致', () => {
    expect(r8d0057Ids()).toEqual(Object.keys(R8D0057))
  })

  it('r8d0057Level / isR8D0057 一致', () => {
    for (const key of Object.keys(R8D0057)) expect(r8d0057Level(key)).toBe(r8d0057Of(key)!.level)
    const hit = Object.keys(R8D0057).find((k) => r8d0057Level(k) >= 2)!
    expect(isR8D0057(hit)).toBe(true)
    expect(isR8D0057('nope')).toBe(false)
  })

  it('r8d0057Line 含文字', () => {
    const key = Object.keys(R8D0057)[0]
    expect(r8d0057Line(key)).toContain(r8d0057Of(key)!.text)
  })
})
