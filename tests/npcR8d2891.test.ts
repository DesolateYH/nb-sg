import { describe, it, expect } from 'vitest'
import { R8D2891, r8d2891Of, r8d2891Line, r8d2891Level, isR8D2891, r8d2891Ids } from '../shared/social/npcR8d2891'

describe('NPC 负责肃', () => {
  it('每人都有负责肃记录', () => {
    for (const key of Object.keys(R8D2891)) {
      const v = r8d2891Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2891Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2891)[0]
    const v = r8d2891Of(key)!
    v.text = '污染'
    expect(r8d2891Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2891Of(bad)).toBeNull()
      expect(r8d2891Line(bad)).toBe('')
      expect(r8d2891Level(bad)).toBe(0)
      expect(isR8D2891(bad)).toBe(false)
    }
  })

  it('r8d2891Ids 与表键一致', () => {
    expect(r8d2891Ids()).toEqual(Object.keys(R8D2891))
  })

  it('r8d2891Level / isR8D2891 一致', () => {
    for (const key of Object.keys(R8D2891)) expect(r8d2891Level(key)).toBe(r8d2891Of(key)!.level)
    const hit = Object.keys(R8D2891).find((k) => r8d2891Level(k) >= 1)!
    expect(isR8D2891(hit)).toBe(true)
    expect(isR8D2891('nope')).toBe(false)
  })

  it('r8d2891Line 含文字', () => {
    const key = Object.keys(R8D2891)[0]
    expect(r8d2891Line(key)).toContain(r8d2891Of(key)!.text)
  })
})
