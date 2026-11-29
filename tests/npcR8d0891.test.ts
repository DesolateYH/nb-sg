import { describe, it, expect } from 'vitest'
import { R8D0891, r8d0891Of, r8d0891Line, r8d0891Level, isR8D0891, r8d0891Ids } from '../shared/social/npcR8d0891'

describe('NPC 负责胆', () => {
  it('每人都有负责胆记录', () => {
    for (const key of Object.keys(R8D0891)) {
      const v = r8d0891Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0891Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0891)[0]
    const v = r8d0891Of(key)!
    v.text = '污染'
    expect(r8d0891Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0891Of(bad)).toBeNull()
      expect(r8d0891Line(bad)).toBe('')
      expect(r8d0891Level(bad)).toBe(0)
      expect(isR8D0891(bad)).toBe(false)
    }
  })

  it('r8d0891Ids 与表键一致', () => {
    expect(r8d0891Ids()).toEqual(Object.keys(R8D0891))
  })

  it('r8d0891Level / isR8D0891 一致', () => {
    for (const key of Object.keys(R8D0891)) expect(r8d0891Level(key)).toBe(r8d0891Of(key)!.level)
    const hit = Object.keys(R8D0891).find((k) => r8d0891Level(k) >= 1)!
    expect(isR8D0891(hit)).toBe(true)
    expect(isR8D0891('nope')).toBe(false)
  })

  it('r8d0891Line 含文字', () => {
    const key = Object.keys(R8D0891)[0]
    expect(r8d0891Line(key)).toContain(r8d0891Of(key)!.text)
  })
})
