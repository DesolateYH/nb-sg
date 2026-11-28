import { describe, it, expect } from 'vitest'
import { R8D0426, r8d0426Of, r8d0426Line, r8d0426Level, isR8D0426, r8d0426Ids } from '../shared/social/npcR8d0426'

describe('NPC 踏实气', () => {
  it('每人都有踏实气记录', () => {
    for (const key of Object.keys(R8D0426)) {
      const v = r8d0426Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0426Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0426)[0]
    const v = r8d0426Of(key)!
    v.text = '污染'
    expect(r8d0426Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0426Of(bad)).toBeNull()
      expect(r8d0426Line(bad)).toBe('')
      expect(r8d0426Level(bad)).toBe(0)
      expect(isR8D0426(bad)).toBe(false)
    }
  })

  it('r8d0426Ids 与表键一致', () => {
    expect(r8d0426Ids()).toEqual(Object.keys(R8D0426))
  })

  it('r8d0426Level / isR8D0426 一致', () => {
    for (const key of Object.keys(R8D0426)) expect(r8d0426Level(key)).toBe(r8d0426Of(key)!.level)
    const hit = Object.keys(R8D0426).find((k) => r8d0426Level(k) >= 1)!
    expect(isR8D0426(hit)).toBe(true)
    expect(isR8D0426('nope')).toBe(false)
  })

  it('r8d0426Line 含文字', () => {
    const key = Object.keys(R8D0426)[0]
    expect(r8d0426Line(key)).toContain(r8d0426Of(key)!.text)
  })
})
