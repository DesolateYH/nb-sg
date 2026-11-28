import { describe, it, expect } from 'vitest'
import { R8D0003, r8d0003Of, r8d0003Line, r8d0003Level, isR8D0003, r8d0003Ids } from '../shared/social/npcR8d0003'

describe('NPC 机敏度', () => {
  it('每人都有机敏度记录', () => {
    for (const key of Object.keys(R8D0003)) {
      const v = r8d0003Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0003Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0003)[0]
    const v = r8d0003Of(key)!
    v.text = '污染'
    expect(r8d0003Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0003Of(bad)).toBeNull()
      expect(r8d0003Line(bad)).toBe('')
      expect(r8d0003Level(bad)).toBe(0)
      expect(isR8D0003(bad)).toBe(false)
    }
  })

  it('r8d0003Ids 与表键一致', () => {
    expect(r8d0003Ids()).toEqual(Object.keys(R8D0003))
  })

  it('r8d0003Level / isR8D0003 一致', () => {
    for (const key of Object.keys(R8D0003)) expect(r8d0003Level(key)).toBe(r8d0003Of(key)!.level)
    const hit = Object.keys(R8D0003).find((k) => r8d0003Level(k) >= 3)!
    expect(isR8D0003(hit)).toBe(true)
    expect(isR8D0003('nope')).toBe(false)
  })

  it('r8d0003Line 含文字', () => {
    const key = Object.keys(R8D0003)[0]
    expect(r8d0003Line(key)).toContain(r8d0003Of(key)!.text)
  })
})
