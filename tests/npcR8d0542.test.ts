import { describe, it, expect } from 'vitest'
import { R8D0542, r8d0542Of, r8d0542Line, r8d0542Level, isR8D0542, r8d0542Ids } from '../shared/social/npcR8d0542'

describe('NPC 虚心神', () => {
  it('每人都有虚心神记录', () => {
    for (const key of Object.keys(R8D0542)) {
      const v = r8d0542Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0542Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0542)[0]
    const v = r8d0542Of(key)!
    v.text = '污染'
    expect(r8d0542Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0542Of(bad)).toBeNull()
      expect(r8d0542Line(bad)).toBe('')
      expect(r8d0542Level(bad)).toBe(0)
      expect(isR8D0542(bad)).toBe(false)
    }
  })

  it('r8d0542Ids 与表键一致', () => {
    expect(r8d0542Ids()).toEqual(Object.keys(R8D0542))
  })

  it('r8d0542Level / isR8D0542 一致', () => {
    for (const key of Object.keys(R8D0542)) expect(r8d0542Level(key)).toBe(r8d0542Of(key)!.level)
    const hit = Object.keys(R8D0542).find((k) => r8d0542Level(k) >= 2)!
    expect(isR8D0542(hit)).toBe(true)
    expect(isR8D0542('nope')).toBe(false)
  })

  it('r8d0542Line 含文字', () => {
    const key = Object.keys(R8D0542)[0]
    expect(r8d0542Line(key)).toContain(r8d0542Of(key)!.text)
  })
})
