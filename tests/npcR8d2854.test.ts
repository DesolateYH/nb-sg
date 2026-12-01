import { describe, it, expect } from 'vitest'
import { R8D2854, r8d2854Of, r8d2854Line, r8d2854Level, isR8D2854, r8d2854Ids } from '../shared/social/npcR8d2854'

describe('NPC 仗义肃', () => {
  it('每人都有仗义肃记录', () => {
    for (const key of Object.keys(R8D2854)) {
      const v = r8d2854Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2854Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2854)[0]
    const v = r8d2854Of(key)!
    v.text = '污染'
    expect(r8d2854Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2854Of(bad)).toBeNull()
      expect(r8d2854Line(bad)).toBe('')
      expect(r8d2854Level(bad)).toBe(0)
      expect(isR8D2854(bad)).toBe(false)
    }
  })

  it('r8d2854Ids 与表键一致', () => {
    expect(r8d2854Ids()).toEqual(Object.keys(R8D2854))
  })

  it('r8d2854Level / isR8D2854 一致', () => {
    for (const key of Object.keys(R8D2854)) expect(r8d2854Level(key)).toBe(r8d2854Of(key)!.level)
    const hit = Object.keys(R8D2854).find((k) => r8d2854Level(k) >= 4)!
    expect(isR8D2854(hit)).toBe(true)
    expect(isR8D2854('nope')).toBe(false)
  })

  it('r8d2854Line 含文字', () => {
    const key = Object.keys(R8D2854)[0]
    expect(r8d2854Line(key)).toContain(r8d2854Of(key)!.text)
  })
})
