import { describe, it, expect } from 'vitest'
import { R8D0492, r8d0492Of, r8d0492Line, r8d0492Level, isR8D0492, r8d0492Ids } from '../shared/social/npcR8d0492'

describe('NPC 担当气', () => {
  it('每人都有担当气记录', () => {
    for (const key of Object.keys(R8D0492)) {
      const v = r8d0492Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0492Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0492)[0]
    const v = r8d0492Of(key)!
    v.text = '污染'
    expect(r8d0492Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0492Of(bad)).toBeNull()
      expect(r8d0492Line(bad)).toBe('')
      expect(r8d0492Level(bad)).toBe(0)
      expect(isR8D0492(bad)).toBe(false)
    }
  })

  it('r8d0492Ids 与表键一致', () => {
    expect(r8d0492Ids()).toEqual(Object.keys(R8D0492))
  })

  it('r8d0492Level / isR8D0492 一致', () => {
    for (const key of Object.keys(R8D0492)) expect(r8d0492Level(key)).toBe(r8d0492Of(key)!.level)
    const hit = Object.keys(R8D0492).find((k) => r8d0492Level(k) >= 2)!
    expect(isR8D0492(hit)).toBe(true)
    expect(isR8D0492('nope')).toBe(false)
  })

  it('r8d0492Line 含文字', () => {
    const key = Object.keys(R8D0492)[0]
    expect(r8d0492Line(key)).toContain(r8d0492Of(key)!.text)
  })
})
