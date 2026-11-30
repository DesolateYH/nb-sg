import { describe, it, expect } from 'vitest'
import { R8D1891, r8d1891Of, r8d1891Line, r8d1891Level, isR8D1891, r8d1891Ids } from '../shared/social/npcR8d1891'

describe('NPC 负责格', () => {
  it('每人都有负责格记录', () => {
    for (const key of Object.keys(R8D1891)) {
      const v = r8d1891Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1891Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1891)[0]
    const v = r8d1891Of(key)!
    v.text = '污染'
    expect(r8d1891Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1891Of(bad)).toBeNull()
      expect(r8d1891Line(bad)).toBe('')
      expect(r8d1891Level(bad)).toBe(0)
      expect(isR8D1891(bad)).toBe(false)
    }
  })

  it('r8d1891Ids 与表键一致', () => {
    expect(r8d1891Ids()).toEqual(Object.keys(R8D1891))
  })

  it('r8d1891Level / isR8D1891 一致', () => {
    for (const key of Object.keys(R8D1891)) expect(r8d1891Level(key)).toBe(r8d1891Of(key)!.level)
    const hit = Object.keys(R8D1891).find((k) => r8d1891Level(k) >= 1)!
    expect(isR8D1891(hit)).toBe(true)
    expect(isR8D1891('nope')).toBe(false)
  })

  it('r8d1891Line 含文字', () => {
    const key = Object.keys(R8D1891)[0]
    expect(r8d1891Line(key)).toContain(r8d1891Of(key)!.text)
  })
})
