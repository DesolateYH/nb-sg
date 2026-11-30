import { describe, it, expect } from 'vitest'
import { R8D1725, r8d1725Of, r8d1725Line, r8d1725Level, isR8D1725, r8d1725Ids } from '../shared/social/npcR8d1725'

describe('NPC 耐心品', () => {
  it('每人都有耐心品记录', () => {
    for (const key of Object.keys(R8D1725)) {
      const v = r8d1725Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1725Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1725)[0]
    const v = r8d1725Of(key)!
    v.text = '污染'
    expect(r8d1725Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1725Of(bad)).toBeNull()
      expect(r8d1725Line(bad)).toBe('')
      expect(r8d1725Level(bad)).toBe(0)
      expect(isR8D1725(bad)).toBe(false)
    }
  })

  it('r8d1725Ids 与表键一致', () => {
    expect(r8d1725Ids()).toEqual(Object.keys(R8D1725))
  })

  it('r8d1725Level / isR8D1725 一致', () => {
    for (const key of Object.keys(R8D1725)) expect(r8d1725Level(key)).toBe(r8d1725Of(key)!.level)
    const hit = Object.keys(R8D1725).find((k) => r8d1725Level(k) >= 5)!
    expect(isR8D1725(hit)).toBe(true)
    expect(isR8D1725('nope')).toBe(false)
  })

  it('r8d1725Line 含文字', () => {
    const key = Object.keys(R8D1725)[0]
    expect(r8d1725Line(key)).toContain(r8d1725Of(key)!.text)
  })
})
