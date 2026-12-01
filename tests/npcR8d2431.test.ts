import { describe, it, expect } from 'vitest'
import { R8D2431, r8d2431Of, r8d2431Line, r8d2431Level, isR8D2431, r8d2431Ids } from '../shared/social/npcR8d2431'

describe('NPC 热忱魄', () => {
  it('每人都有热忱魄记录', () => {
    for (const key of Object.keys(R8D2431)) {
      const v = r8d2431Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2431Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2431)[0]
    const v = r8d2431Of(key)!
    v.text = '污染'
    expect(r8d2431Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2431Of(bad)).toBeNull()
      expect(r8d2431Line(bad)).toBe('')
      expect(r8d2431Level(bad)).toBe(0)
      expect(isR8D2431(bad)).toBe(false)
    }
  })

  it('r8d2431Ids 与表键一致', () => {
    expect(r8d2431Ids()).toEqual(Object.keys(R8D2431))
  })

  it('r8d2431Level / isR8D2431 一致', () => {
    for (const key of Object.keys(R8D2431)) expect(r8d2431Level(key)).toBe(r8d2431Of(key)!.level)
    const hit = Object.keys(R8D2431).find((k) => r8d2431Level(k) >= 1)!
    expect(isR8D2431(hit)).toBe(true)
    expect(isR8D2431('nope')).toBe(false)
  })

  it('r8d2431Line 含文字', () => {
    const key = Object.keys(R8D2431)[0]
    expect(r8d2431Line(key)).toContain(r8d2431Of(key)!.text)
  })
})
