import { describe, it, expect } from 'vitest'
import { R8D2989, r8d2989Of, r8d2989Line, r8d2989Level, isR8D2989, r8d2989Ids } from '../shared/social/npcR8d2989'

describe('NPC 守信穆', () => {
  it('每人都有守信穆记录', () => {
    for (const key of Object.keys(R8D2989)) {
      const v = r8d2989Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2989Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2989)[0]
    const v = r8d2989Of(key)!
    v.text = '污染'
    expect(r8d2989Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2989Of(bad)).toBeNull()
      expect(r8d2989Line(bad)).toBe('')
      expect(r8d2989Level(bad)).toBe(0)
      expect(isR8D2989(bad)).toBe(false)
    }
  })

  it('r8d2989Ids 与表键一致', () => {
    expect(r8d2989Ids()).toEqual(Object.keys(R8D2989))
  })

  it('r8d2989Level / isR8D2989 一致', () => {
    for (const key of Object.keys(R8D2989)) expect(r8d2989Level(key)).toBe(r8d2989Of(key)!.level)
    const hit = Object.keys(R8D2989).find((k) => r8d2989Level(k) >= 4)!
    expect(isR8D2989(hit)).toBe(true)
    expect(isR8D2989('nope')).toBe(false)
  })

  it('r8d2989Line 含文字', () => {
    const key = Object.keys(R8D2989)[0]
    expect(r8d2989Line(key)).toContain(r8d2989Of(key)!.text)
  })
})
