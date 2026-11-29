import { describe, it, expect } from 'vitest'
import { R8D0989, r8d0989Of, r8d0989Line, r8d0989Level, isR8D0989, r8d0989Ids } from '../shared/social/npcR8d0989'

describe('NPC 守信锋', () => {
  it('每人都有守信锋记录', () => {
    for (const key of Object.keys(R8D0989)) {
      const v = r8d0989Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0989Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0989)[0]
    const v = r8d0989Of(key)!
    v.text = '污染'
    expect(r8d0989Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0989Of(bad)).toBeNull()
      expect(r8d0989Line(bad)).toBe('')
      expect(r8d0989Level(bad)).toBe(0)
      expect(isR8D0989(bad)).toBe(false)
    }
  })

  it('r8d0989Ids 与表键一致', () => {
    expect(r8d0989Ids()).toEqual(Object.keys(R8D0989))
  })

  it('r8d0989Level / isR8D0989 一致', () => {
    for (const key of Object.keys(R8D0989)) expect(r8d0989Level(key)).toBe(r8d0989Of(key)!.level)
    const hit = Object.keys(R8D0989).find((k) => r8d0989Level(k) >= 4)!
    expect(isR8D0989(hit)).toBe(true)
    expect(isR8D0989('nope')).toBe(false)
  })

  it('r8d0989Line 含文字', () => {
    const key = Object.keys(R8D0989)[0]
    expect(r8d0989Line(key)).toContain(r8d0989Of(key)!.text)
  })
})
