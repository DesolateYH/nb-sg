import { describe, it, expect } from 'vitest'
import { R8D0951, r8d0951Of, r8d0951Line, r8d0951Level, isR8D0951, r8d0951Ids } from '../shared/social/npcR8d0951'

describe('NPC 正直锋', () => {
  it('每人都有正直锋记录', () => {
    for (const key of Object.keys(R8D0951)) {
      const v = r8d0951Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0951Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0951)[0]
    const v = r8d0951Of(key)!
    v.text = '污染'
    expect(r8d0951Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0951Of(bad)).toBeNull()
      expect(r8d0951Line(bad)).toBe('')
      expect(r8d0951Level(bad)).toBe(0)
      expect(isR8D0951(bad)).toBe(false)
    }
  })

  it('r8d0951Ids 与表键一致', () => {
    expect(r8d0951Ids()).toEqual(Object.keys(R8D0951))
  })

  it('r8d0951Level / isR8D0951 一致', () => {
    for (const key of Object.keys(R8D0951)) expect(r8d0951Level(key)).toBe(r8d0951Of(key)!.level)
    const hit = Object.keys(R8D0951).find((k) => r8d0951Level(k) >= 1)!
    expect(isR8D0951(hit)).toBe(true)
    expect(isR8D0951('nope')).toBe(false)
  })

  it('r8d0951Line 含文字', () => {
    const key = Object.keys(R8D0951)[0]
    expect(r8d0951Line(key)).toContain(r8d0951Of(key)!.text)
  })
})
