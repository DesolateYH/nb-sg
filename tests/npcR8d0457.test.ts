import { describe, it, expect } from 'vitest'
import { R8D0457, r8d0457Of, r8d0457Line, r8d0457Level, isR8D0457, r8d0457Ids } from '../shared/social/npcR8d0457'

describe('NPC 慈悲气', () => {
  it('每人都有慈悲气记录', () => {
    for (const key of Object.keys(R8D0457)) {
      const v = r8d0457Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0457Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0457)[0]
    const v = r8d0457Of(key)!
    v.text = '污染'
    expect(r8d0457Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0457Of(bad)).toBeNull()
      expect(r8d0457Line(bad)).toBe('')
      expect(r8d0457Level(bad)).toBe(0)
      expect(isR8D0457(bad)).toBe(false)
    }
  })

  it('r8d0457Ids 与表键一致', () => {
    expect(r8d0457Ids()).toEqual(Object.keys(R8D0457))
  })

  it('r8d0457Level / isR8D0457 一致', () => {
    for (const key of Object.keys(R8D0457)) expect(r8d0457Level(key)).toBe(r8d0457Of(key)!.level)
    const hit = Object.keys(R8D0457).find((k) => r8d0457Level(k) >= 2)!
    expect(isR8D0457(hit)).toBe(true)
    expect(isR8D0457('nope')).toBe(false)
  })

  it('r8d0457Line 含文字', () => {
    const key = Object.keys(R8D0457)[0]
    expect(r8d0457Line(key)).toContain(r8d0457Of(key)!.text)
  })
})
