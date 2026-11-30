import { describe, it, expect } from 'vitest'
import { R8D2003, r8d2003Of, r8d2003Line, r8d2003Level, isR8D2003, r8d2003Ids } from '../shared/social/npcR8d2003'

describe('NPC 机敏风', () => {
  it('每人都有机敏风记录', () => {
    for (const key of Object.keys(R8D2003)) {
      const v = r8d2003Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2003Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2003)[0]
    const v = r8d2003Of(key)!
    v.text = '污染'
    expect(r8d2003Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2003Of(bad)).toBeNull()
      expect(r8d2003Line(bad)).toBe('')
      expect(r8d2003Level(bad)).toBe(0)
      expect(isR8D2003(bad)).toBe(false)
    }
  })

  it('r8d2003Ids 与表键一致', () => {
    expect(r8d2003Ids()).toEqual(Object.keys(R8D2003))
  })

  it('r8d2003Level / isR8D2003 一致', () => {
    for (const key of Object.keys(R8D2003)) expect(r8d2003Level(key)).toBe(r8d2003Of(key)!.level)
    const hit = Object.keys(R8D2003).find((k) => r8d2003Level(k) >= 3)!
    expect(isR8D2003(hit)).toBe(true)
    expect(isR8D2003('nope')).toBe(false)
  })

  it('r8d2003Line 含文字', () => {
    const key = Object.keys(R8D2003)[0]
    expect(r8d2003Line(key)).toContain(r8d2003Of(key)!.text)
  })
})
