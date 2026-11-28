import { describe, it, expect } from 'vitest'
import { R8D0062, r8d0062Of, r8d0062Line, r8d0062Level, isR8D0062, r8d0062Ids } from '../shared/social/npcR8d0062'

describe('NPC 诙谐度', () => {
  it('每人都有诙谐度记录', () => {
    for (const key of Object.keys(R8D0062)) {
      const v = r8d0062Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0062Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0062)[0]
    const v = r8d0062Of(key)!
    v.text = '污染'
    expect(r8d0062Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0062Of(bad)).toBeNull()
      expect(r8d0062Line(bad)).toBe('')
      expect(r8d0062Level(bad)).toBe(0)
      expect(isR8D0062(bad)).toBe(false)
    }
  })

  it('r8d0062Ids 与表键一致', () => {
    expect(r8d0062Ids()).toEqual(Object.keys(R8D0062))
  })

  it('r8d0062Level / isR8D0062 一致', () => {
    for (const key of Object.keys(R8D0062)) expect(r8d0062Level(key)).toBe(r8d0062Of(key)!.level)
    const hit = Object.keys(R8D0062).find((k) => r8d0062Level(k) >= 2)!
    expect(isR8D0062(hit)).toBe(true)
    expect(isR8D0062('nope')).toBe(false)
  })

  it('r8d0062Line 含文字', () => {
    const key = Object.keys(R8D0062)[0]
    expect(r8d0062Line(key)).toContain(r8d0062Of(key)!.text)
  })
})
