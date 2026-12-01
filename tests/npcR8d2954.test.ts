import { describe, it, expect } from 'vitest'
import { R8D2954, r8d2954Of, r8d2954Line, r8d2954Level, isR8D2954, r8d2954Ids } from '../shared/social/npcR8d2954'

describe('NPC 仗义穆', () => {
  it('每人都有仗义穆记录', () => {
    for (const key of Object.keys(R8D2954)) {
      const v = r8d2954Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2954Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2954)[0]
    const v = r8d2954Of(key)!
    v.text = '污染'
    expect(r8d2954Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2954Of(bad)).toBeNull()
      expect(r8d2954Line(bad)).toBe('')
      expect(r8d2954Level(bad)).toBe(0)
      expect(isR8D2954(bad)).toBe(false)
    }
  })

  it('r8d2954Ids 与表键一致', () => {
    expect(r8d2954Ids()).toEqual(Object.keys(R8D2954))
  })

  it('r8d2954Level / isR8D2954 一致', () => {
    for (const key of Object.keys(R8D2954)) expect(r8d2954Level(key)).toBe(r8d2954Of(key)!.level)
    const hit = Object.keys(R8D2954).find((k) => r8d2954Level(k) >= 4)!
    expect(isR8D2954(hit)).toBe(true)
    expect(isR8D2954('nope')).toBe(false)
  })

  it('r8d2954Line 含文字', () => {
    const key = Object.keys(R8D2954)[0]
    expect(r8d2954Line(key)).toContain(r8d2954Of(key)!.text)
  })
})
