import { describe, it, expect } from 'vitest'
import { R8D1062, r8d1062Of, r8d1062Line, r8d1062Level, isR8D1062, r8d1062Ids } from '../shared/social/npcR8d1062'

describe('NPC 诙谐志', () => {
  it('每人都有诙谐志记录', () => {
    for (const key of Object.keys(R8D1062)) {
      const v = r8d1062Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1062Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1062)[0]
    const v = r8d1062Of(key)!
    v.text = '污染'
    expect(r8d1062Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1062Of(bad)).toBeNull()
      expect(r8d1062Line(bad)).toBe('')
      expect(r8d1062Level(bad)).toBe(0)
      expect(isR8D1062(bad)).toBe(false)
    }
  })

  it('r8d1062Ids 与表键一致', () => {
    expect(r8d1062Ids()).toEqual(Object.keys(R8D1062))
  })

  it('r8d1062Level / isR8D1062 一致', () => {
    for (const key of Object.keys(R8D1062)) expect(r8d1062Level(key)).toBe(r8d1062Of(key)!.level)
    const hit = Object.keys(R8D1062).find((k) => r8d1062Level(k) >= 2)!
    expect(isR8D1062(hit)).toBe(true)
    expect(isR8D1062('nope')).toBe(false)
  })

  it('r8d1062Line 含文字', () => {
    const key = Object.keys(R8D1062)[0]
    expect(r8d1062Line(key)).toContain(r8d1062Of(key)!.text)
  })
})
