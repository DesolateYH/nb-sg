import { describe, it, expect } from 'vitest'
import { R8D1426, r8d1426Of, r8d1426Line, r8d1426Level, isR8D1426, r8d1426Ids } from '../shared/social/npcR8d1426'

describe('NPC 踏实思', () => {
  it('每人都有踏实思记录', () => {
    for (const key of Object.keys(R8D1426)) {
      const v = r8d1426Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1426Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1426)[0]
    const v = r8d1426Of(key)!
    v.text = '污染'
    expect(r8d1426Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1426Of(bad)).toBeNull()
      expect(r8d1426Line(bad)).toBe('')
      expect(r8d1426Level(bad)).toBe(0)
      expect(isR8D1426(bad)).toBe(false)
    }
  })

  it('r8d1426Ids 与表键一致', () => {
    expect(r8d1426Ids()).toEqual(Object.keys(R8D1426))
  })

  it('r8d1426Level / isR8D1426 一致', () => {
    for (const key of Object.keys(R8D1426)) expect(r8d1426Level(key)).toBe(r8d1426Of(key)!.level)
    const hit = Object.keys(R8D1426).find((k) => r8d1426Level(k) >= 1)!
    expect(isR8D1426(hit)).toBe(true)
    expect(isR8D1426('nope')).toBe(false)
  })

  it('r8d1426Line 含文字', () => {
    const key = Object.keys(R8D1426)[0]
    expect(r8d1426Line(key)).toContain(r8d1426Of(key)!.text)
  })
})
