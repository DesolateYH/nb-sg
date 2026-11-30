import { describe, it, expect } from 'vitest'
import { R8D1003, r8d1003Of, r8d1003Line, r8d1003Level, isR8D1003, r8d1003Ids } from '../shared/social/npcR8d1003'

describe('NPC 机敏志', () => {
  it('每人都有机敏志记录', () => {
    for (const key of Object.keys(R8D1003)) {
      const v = r8d1003Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1003Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1003)[0]
    const v = r8d1003Of(key)!
    v.text = '污染'
    expect(r8d1003Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1003Of(bad)).toBeNull()
      expect(r8d1003Line(bad)).toBe('')
      expect(r8d1003Level(bad)).toBe(0)
      expect(isR8D1003(bad)).toBe(false)
    }
  })

  it('r8d1003Ids 与表键一致', () => {
    expect(r8d1003Ids()).toEqual(Object.keys(R8D1003))
  })

  it('r8d1003Level / isR8D1003 一致', () => {
    for (const key of Object.keys(R8D1003)) expect(r8d1003Level(key)).toBe(r8d1003Of(key)!.level)
    const hit = Object.keys(R8D1003).find((k) => r8d1003Level(k) >= 3)!
    expect(isR8D1003(hit)).toBe(true)
    expect(isR8D1003('nope')).toBe(false)
  })

  it('r8d1003Line 含文字', () => {
    const key = Object.keys(R8D1003)[0]
    expect(r8d1003Line(key)).toContain(r8d1003Of(key)!.text)
  })
})
