import { describe, it, expect } from 'vitest'
import { R8D1357, r8d1357Of, r8d1357Line, r8d1357Level, isR8D1357, r8d1357Ids } from '../shared/social/npcR8d1357'

describe('NPC 慈悲念', () => {
  it('每人都有慈悲念记录', () => {
    for (const key of Object.keys(R8D1357)) {
      const v = r8d1357Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1357Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1357)[0]
    const v = r8d1357Of(key)!
    v.text = '污染'
    expect(r8d1357Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1357Of(bad)).toBeNull()
      expect(r8d1357Line(bad)).toBe('')
      expect(r8d1357Level(bad)).toBe(0)
      expect(isR8D1357(bad)).toBe(false)
    }
  })

  it('r8d1357Ids 与表键一致', () => {
    expect(r8d1357Ids()).toEqual(Object.keys(R8D1357))
  })

  it('r8d1357Level / isR8D1357 一致', () => {
    for (const key of Object.keys(R8D1357)) expect(r8d1357Level(key)).toBe(r8d1357Of(key)!.level)
    const hit = Object.keys(R8D1357).find((k) => r8d1357Level(k) >= 2)!
    expect(isR8D1357(hit)).toBe(true)
    expect(isR8D1357('nope')).toBe(false)
  })

  it('r8d1357Line 含文字', () => {
    const key = Object.keys(R8D1357)[0]
    expect(r8d1357Line(key)).toContain(r8d1357Of(key)!.text)
  })
})
