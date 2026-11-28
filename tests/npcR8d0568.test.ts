import { describe, it, expect } from 'vitest'
import { R8D0568, r8d0568Of, r8d0568Line, r8d0568Level, isR8D0568, r8d0568Ids } from '../shared/social/npcR8d0568'

describe('NPC 勇猛神', () => {
  it('每人都有勇猛神记录', () => {
    for (const key of Object.keys(R8D0568)) {
      const v = r8d0568Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0568Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0568)[0]
    const v = r8d0568Of(key)!
    v.text = '污染'
    expect(r8d0568Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0568Of(bad)).toBeNull()
      expect(r8d0568Line(bad)).toBe('')
      expect(r8d0568Level(bad)).toBe(0)
      expect(isR8D0568(bad)).toBe(false)
    }
  })

  it('r8d0568Ids 与表键一致', () => {
    expect(r8d0568Ids()).toEqual(Object.keys(R8D0568))
  })

  it('r8d0568Level / isR8D0568 一致', () => {
    for (const key of Object.keys(R8D0568)) expect(r8d0568Level(key)).toBe(r8d0568Of(key)!.level)
    const hit = Object.keys(R8D0568).find((k) => r8d0568Level(k) >= 3)!
    expect(isR8D0568(hit)).toBe(true)
    expect(isR8D0568('nope')).toBe(false)
  })

  it('r8d0568Line 含文字', () => {
    const key = Object.keys(R8D0568)[0]
    expect(r8d0568Line(key)).toContain(r8d0568Of(key)!.text)
  })
})
