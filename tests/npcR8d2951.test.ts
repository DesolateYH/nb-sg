import { describe, it, expect } from 'vitest'
import { R8D2951, r8d2951Of, r8d2951Line, r8d2951Level, isR8D2951, r8d2951Ids } from '../shared/social/npcR8d2951'

describe('NPC 正直穆', () => {
  it('每人都有正直穆记录', () => {
    for (const key of Object.keys(R8D2951)) {
      const v = r8d2951Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2951Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2951)[0]
    const v = r8d2951Of(key)!
    v.text = '污染'
    expect(r8d2951Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2951Of(bad)).toBeNull()
      expect(r8d2951Line(bad)).toBe('')
      expect(r8d2951Level(bad)).toBe(0)
      expect(isR8D2951(bad)).toBe(false)
    }
  })

  it('r8d2951Ids 与表键一致', () => {
    expect(r8d2951Ids()).toEqual(Object.keys(R8D2951))
  })

  it('r8d2951Level / isR8D2951 一致', () => {
    for (const key of Object.keys(R8D2951)) expect(r8d2951Level(key)).toBe(r8d2951Of(key)!.level)
    const hit = Object.keys(R8D2951).find((k) => r8d2951Level(k) >= 1)!
    expect(isR8D2951(hit)).toBe(true)
    expect(isR8D2951('nope')).toBe(false)
  })

  it('r8d2951Line 含文字', () => {
    const key = Object.keys(R8D2951)[0]
    expect(r8d2951Line(key)).toContain(r8d2951Of(key)!.text)
  })
})
