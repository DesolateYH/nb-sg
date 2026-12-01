import { describe, it, expect } from 'vitest'
import { R8D2426, r8d2426Of, r8d2426Line, r8d2426Level, isR8D2426, r8d2426Ids } from '../shared/social/npcR8d2426'

describe('NPC 踏实魄', () => {
  it('每人都有踏实魄记录', () => {
    for (const key of Object.keys(R8D2426)) {
      const v = r8d2426Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2426Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2426)[0]
    const v = r8d2426Of(key)!
    v.text = '污染'
    expect(r8d2426Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2426Of(bad)).toBeNull()
      expect(r8d2426Line(bad)).toBe('')
      expect(r8d2426Level(bad)).toBe(0)
      expect(isR8D2426(bad)).toBe(false)
    }
  })

  it('r8d2426Ids 与表键一致', () => {
    expect(r8d2426Ids()).toEqual(Object.keys(R8D2426))
  })

  it('r8d2426Level / isR8D2426 一致', () => {
    for (const key of Object.keys(R8D2426)) expect(r8d2426Level(key)).toBe(r8d2426Of(key)!.level)
    const hit = Object.keys(R8D2426).find((k) => r8d2426Level(k) >= 1)!
    expect(isR8D2426(hit)).toBe(true)
    expect(isR8D2426('nope')).toBe(false)
  })

  it('r8d2426Line 含文字', () => {
    const key = Object.keys(R8D2426)[0]
    expect(r8d2426Line(key)).toContain(r8d2426Of(key)!.text)
  })
})
