import { describe, it, expect } from 'vitest'
import { R8D0521, r8d0521Of, r8d0521Line, r8d0521Level, isR8D0521, r8d0521Ids } from '../shared/social/npcR8d0521'

describe('NPC 认真神', () => {
  it('每人都有认真神记录', () => {
    for (const key of Object.keys(R8D0521)) {
      const v = r8d0521Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0521Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0521)[0]
    const v = r8d0521Of(key)!
    v.text = '污染'
    expect(r8d0521Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0521Of(bad)).toBeNull()
      expect(r8d0521Line(bad)).toBe('')
      expect(r8d0521Level(bad)).toBe(0)
      expect(isR8D0521(bad)).toBe(false)
    }
  })

  it('r8d0521Ids 与表键一致', () => {
    expect(r8d0521Ids()).toEqual(Object.keys(R8D0521))
  })

  it('r8d0521Level / isR8D0521 一致', () => {
    for (const key of Object.keys(R8D0521)) expect(r8d0521Level(key)).toBe(r8d0521Of(key)!.level)
    const hit = Object.keys(R8D0521).find((k) => r8d0521Level(k) >= 1)!
    expect(isR8D0521(hit)).toBe(true)
    expect(isR8D0521('nope')).toBe(false)
  })

  it('r8d0521Line 含文字', () => {
    const key = Object.keys(R8D0521)[0]
    expect(r8d0521Line(key)).toContain(r8d0521Of(key)!.text)
  })
})
