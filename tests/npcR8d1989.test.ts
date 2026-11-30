import { describe, it, expect } from 'vitest'
import { R8D1989, r8d1989Of, r8d1989Line, r8d1989Level, isR8D1989, r8d1989Ids } from '../shared/social/npcR8d1989'

describe('NPC 守信怀', () => {
  it('每人都有守信怀记录', () => {
    for (const key of Object.keys(R8D1989)) {
      const v = r8d1989Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1989Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1989)[0]
    const v = r8d1989Of(key)!
    v.text = '污染'
    expect(r8d1989Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1989Of(bad)).toBeNull()
      expect(r8d1989Line(bad)).toBe('')
      expect(r8d1989Level(bad)).toBe(0)
      expect(isR8D1989(bad)).toBe(false)
    }
  })

  it('r8d1989Ids 与表键一致', () => {
    expect(r8d1989Ids()).toEqual(Object.keys(R8D1989))
  })

  it('r8d1989Level / isR8D1989 一致', () => {
    for (const key of Object.keys(R8D1989)) expect(r8d1989Level(key)).toBe(r8d1989Of(key)!.level)
    const hit = Object.keys(R8D1989).find((k) => r8d1989Level(k) >= 4)!
    expect(isR8D1989(hit)).toBe(true)
    expect(isR8D1989('nope')).toBe(false)
  })

  it('r8d1989Line 含文字', () => {
    const key = Object.keys(R8D1989)[0]
    expect(r8d1989Line(key)).toContain(r8d1989Of(key)!.text)
  })
})
