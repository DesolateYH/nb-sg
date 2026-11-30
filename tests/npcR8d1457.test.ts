import { describe, it, expect } from 'vitest'
import { R8D1457, r8d1457Of, r8d1457Line, r8d1457Level, isR8D1457, r8d1457Ids } from '../shared/social/npcR8d1457'

describe('NPC 慈悲思', () => {
  it('每人都有慈悲思记录', () => {
    for (const key of Object.keys(R8D1457)) {
      const v = r8d1457Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1457Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1457)[0]
    const v = r8d1457Of(key)!
    v.text = '污染'
    expect(r8d1457Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1457Of(bad)).toBeNull()
      expect(r8d1457Line(bad)).toBe('')
      expect(r8d1457Level(bad)).toBe(0)
      expect(isR8D1457(bad)).toBe(false)
    }
  })

  it('r8d1457Ids 与表键一致', () => {
    expect(r8d1457Ids()).toEqual(Object.keys(R8D1457))
  })

  it('r8d1457Level / isR8D1457 一致', () => {
    for (const key of Object.keys(R8D1457)) expect(r8d1457Level(key)).toBe(r8d1457Of(key)!.level)
    const hit = Object.keys(R8D1457).find((k) => r8d1457Level(k) >= 2)!
    expect(isR8D1457(hit)).toBe(true)
    expect(isR8D1457('nope')).toBe(false)
  })

  it('r8d1457Line 含文字', () => {
    const key = Object.keys(R8D1457)[0]
    expect(r8d1457Line(key)).toContain(r8d1457Of(key)!.text)
  })
})
