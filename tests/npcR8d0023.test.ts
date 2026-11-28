import { describe, it, expect } from 'vitest'
import { R8D0023, r8d0023Of, r8d0023Line, r8d0023Level, isR8D0023, r8d0023Ids } from '../shared/social/npcR8d0023'

describe('NPC 细致度', () => {
  it('每人都有细致度记录', () => {
    for (const key of Object.keys(R8D0023)) {
      const v = r8d0023Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0023Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0023)[0]
    const v = r8d0023Of(key)!
    v.text = '污染'
    expect(r8d0023Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0023Of(bad)).toBeNull()
      expect(r8d0023Line(bad)).toBe('')
      expect(r8d0023Level(bad)).toBe(0)
      expect(isR8D0023(bad)).toBe(false)
    }
  })

  it('r8d0023Ids 与表键一致', () => {
    expect(r8d0023Ids()).toEqual(Object.keys(R8D0023))
  })

  it('r8d0023Level / isR8D0023 一致', () => {
    for (const key of Object.keys(R8D0023)) expect(r8d0023Level(key)).toBe(r8d0023Of(key)!.level)
    const hit = Object.keys(R8D0023).find((k) => r8d0023Level(k) >= 3)!
    expect(isR8D0023(hit)).toBe(true)
    expect(isR8D0023('nope')).toBe(false)
  })

  it('r8d0023Line 含文字', () => {
    const key = Object.keys(R8D0023)[0]
    expect(r8d0023Line(key)).toContain(r8d0023Of(key)!.text)
  })
})
