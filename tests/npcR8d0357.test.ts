import { describe, it, expect } from 'vitest'
import { R8D0357, r8d0357Of, r8d0357Line, r8d0357Level, isR8D0357, r8d0357Ids } from '../shared/social/npcR8d0357'

describe('NPC 慈悲心', () => {
  it('每人都有慈悲心记录', () => {
    for (const key of Object.keys(R8D0357)) {
      const v = r8d0357Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0357Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0357)[0]
    const v = r8d0357Of(key)!
    v.text = '污染'
    expect(r8d0357Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0357Of(bad)).toBeNull()
      expect(r8d0357Line(bad)).toBe('')
      expect(r8d0357Level(bad)).toBe(0)
      expect(isR8D0357(bad)).toBe(false)
    }
  })

  it('r8d0357Ids 与表键一致', () => {
    expect(r8d0357Ids()).toEqual(Object.keys(R8D0357))
  })

  it('r8d0357Level / isR8D0357 一致', () => {
    for (const key of Object.keys(R8D0357)) expect(r8d0357Level(key)).toBe(r8d0357Of(key)!.level)
    const hit = Object.keys(R8D0357).find((k) => r8d0357Level(k) >= 2)!
    expect(isR8D0357(hit)).toBe(true)
    expect(isR8D0357('nope')).toBe(false)
  })

  it('r8d0357Line 含文字', () => {
    const key = Object.keys(R8D0357)[0]
    expect(r8d0357Line(key)).toContain(r8d0357Of(key)!.text)
  })
})
