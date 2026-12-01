import { describe, it, expect } from 'vitest'
import { R8D2457, r8d2457Of, r8d2457Line, r8d2457Level, isR8D2457, r8d2457Ids } from '../shared/social/npcR8d2457'

describe('NPC 慈悲魄', () => {
  it('每人都有慈悲魄记录', () => {
    for (const key of Object.keys(R8D2457)) {
      const v = r8d2457Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2457Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2457)[0]
    const v = r8d2457Of(key)!
    v.text = '污染'
    expect(r8d2457Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2457Of(bad)).toBeNull()
      expect(r8d2457Line(bad)).toBe('')
      expect(r8d2457Level(bad)).toBe(0)
      expect(isR8D2457(bad)).toBe(false)
    }
  })

  it('r8d2457Ids 与表键一致', () => {
    expect(r8d2457Ids()).toEqual(Object.keys(R8D2457))
  })

  it('r8d2457Level / isR8D2457 一致', () => {
    for (const key of Object.keys(R8D2457)) expect(r8d2457Level(key)).toBe(r8d2457Of(key)!.level)
    const hit = Object.keys(R8D2457).find((k) => r8d2457Level(k) >= 2)!
    expect(isR8D2457(hit)).toBe(true)
    expect(isR8D2457('nope')).toBe(false)
  })

  it('r8d2457Line 含文字', () => {
    const key = Object.keys(R8D2457)[0]
    expect(r8d2457Line(key)).toContain(r8d2457Of(key)!.text)
  })
})
