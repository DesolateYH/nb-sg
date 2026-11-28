import { describe, it, expect } from 'vitest'
import { R8D0589, r8d0589Of, r8d0589Line, r8d0589Level, isR8D0589, r8d0589Ids } from '../shared/social/npcR8d0589'

describe('NPC 守信神', () => {
  it('每人都有守信神记录', () => {
    for (const key of Object.keys(R8D0589)) {
      const v = r8d0589Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0589Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0589)[0]
    const v = r8d0589Of(key)!
    v.text = '污染'
    expect(r8d0589Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0589Of(bad)).toBeNull()
      expect(r8d0589Line(bad)).toBe('')
      expect(r8d0589Level(bad)).toBe(0)
      expect(isR8D0589(bad)).toBe(false)
    }
  })

  it('r8d0589Ids 与表键一致', () => {
    expect(r8d0589Ids()).toEqual(Object.keys(R8D0589))
  })

  it('r8d0589Level / isR8D0589 一致', () => {
    for (const key of Object.keys(R8D0589)) expect(r8d0589Level(key)).toBe(r8d0589Of(key)!.level)
    const hit = Object.keys(R8D0589).find((k) => r8d0589Level(k) >= 4)!
    expect(isR8D0589(hit)).toBe(true)
    expect(isR8D0589('nope')).toBe(false)
  })

  it('r8d0589Line 含文字', () => {
    const key = Object.keys(R8D0589)[0]
    expect(r8d0589Line(key)).toContain(r8d0589Of(key)!.text)
  })
})
