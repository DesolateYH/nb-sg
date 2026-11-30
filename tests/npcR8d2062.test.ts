import { describe, it, expect } from 'vitest'
import { R8D2062, r8d2062Of, r8d2062Line, r8d2062Level, isR8D2062, r8d2062Ids } from '../shared/social/npcR8d2062'

describe('NPC 诙谐风', () => {
  it('每人都有诙谐风记录', () => {
    for (const key of Object.keys(R8D2062)) {
      const v = r8d2062Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2062Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2062)[0]
    const v = r8d2062Of(key)!
    v.text = '污染'
    expect(r8d2062Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2062Of(bad)).toBeNull()
      expect(r8d2062Line(bad)).toBe('')
      expect(r8d2062Level(bad)).toBe(0)
      expect(isR8D2062(bad)).toBe(false)
    }
  })

  it('r8d2062Ids 与表键一致', () => {
    expect(r8d2062Ids()).toEqual(Object.keys(R8D2062))
  })

  it('r8d2062Level / isR8D2062 一致', () => {
    for (const key of Object.keys(R8D2062)) expect(r8d2062Level(key)).toBe(r8d2062Of(key)!.level)
    const hit = Object.keys(R8D2062).find((k) => r8d2062Level(k) >= 2)!
    expect(isR8D2062(hit)).toBe(true)
    expect(isR8D2062('nope')).toBe(false)
  })

  it('r8d2062Line 含文字', () => {
    const key = Object.keys(R8D2062)[0]
    expect(r8d2062Line(key)).toContain(r8d2062Of(key)!.text)
  })
})
